"""
BREWORA Coffee - Flask Backend Application
------------------------------------------
A clean, beginner-friendly Flask server that serves the BREWORA website
and provides JSON REST endpoints for products, newsletter subscriptions,
and customer contact messages backed by SQLite.
"""

import re
from flask import Flask, jsonify, render_template, request
from database import (
    add_contact_message,
    add_subscriber,
    get_all_products,
    get_product_by_id,
    init_db,
)

# Initialize the Flask application
app = Flask(__name__)

# Simple, reliable regular expression for basic email format validation
EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")

# Ensure database tables exist and initial coffee catalog is seeded on startup
init_db()


def is_valid_email(email):
    """Check whether the provided string is a plausible email address."""
    if not email or len(email) > 254:
        return False
    return bool(EMAIL_REGEX.match(email.strip()))


# ---------------------------------------------------------------------------
# Page Routes
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    """Render the main BREWORA promotional website with products from SQLite."""
    products = get_all_products()
    return render_template("index.html", products=products)


# ---------------------------------------------------------------------------
# REST API Routes
# ---------------------------------------------------------------------------

@app.route("/api/products", methods=["GET"])
def api_products():
    """
    Return coffee products as JSON.
    Supports optional query parameter: /api/products?category=espresso
    """
    category = request.args.get("category", default="all", type=str)
    products = get_all_products(category=category)
    return jsonify(
        {
            "status": "success",
            "category": category,
            "count": len(products),
            "products": products,
        }
    ), 200


@app.route("/api/products/<int:product_id>", methods=["GET"])
def api_single_product(product_id):
    """Return a single coffee product by ID as JSON."""
    product = get_product_by_id(product_id)
    if not product:
        return jsonify({"status": "error", "message": "Product not found."}), 404
    return jsonify({"status": "success", "product": product}), 200


@app.route("/api/subscribe", methods=["POST"])
def api_subscribe():
    """Validate and store a newsletter subscription email in SQLite."""
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip()

    if not is_valid_email(email):
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Please enter a valid email address.",
                }
            ),
            400,
        )

    success, message, status_code = add_subscriber(email)
    return (
        jsonify(
            {
                "status": "success" if success else "error",
                "message": message,
            }
        ),
        status_code,
    )


@app.route("/api/contact", methods=["POST"])
def api_contact():
    """Validate and save a customer contact form submission in SQLite."""
    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    subject = str(data.get("subject", "")).strip()
    message = str(data.get("message", "")).strip()

    # Basic field validation
    if len(name) < 2 or len(name) > 100:
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Please enter your full name (2 to 100 characters).",
                }
            ),
            400,
        )

    if not is_valid_email(email):
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Please provide a valid email address.",
                }
            ),
            400,
        )

    if len(subject) < 3 or len(subject) > 150:
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Please enter a subject (3 to 150 characters).",
                }
            ),
            400,
        )

    if len(message) < 10 or len(message) > 2000:
        return (
            jsonify(
                {
                    "status": "error",
                    "message": "Please write a message (at least 10 characters).",
                }
            ),
            400,
        )

    record_id = add_contact_message(name, email, subject, message)
    return (
        jsonify(
            {
                "status": "success",
                "id": record_id,
                "message": "Thank you for reaching out. Our roastery concierge will reply within 24 hours.",
            }
        ),
        201,
    )


# ---------------------------------------------------------------------------
# Run Server
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    # Debug mode enabled for local development only
    app.run(host="127.0.0.1", port=5000, debug=True)

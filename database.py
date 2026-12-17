"""
BREWORA Coffee - SQLite Database Module
-------------------------------------
Beginner-friendly database setup and helper functions using Python's built-in
sqlite3 module. Manages three tables:
  1. products          - Coffee catalog items
  2. subscribers       - Newsletter email subscriptions
  3. contact_messages  - Customer inquiries from the contact form
"""

import os
import sqlite3
from datetime import datetime, timezone

# Store the SQLite database file inside the BREWORA project directory
BASE_DIR = os.environ.get("DATABASE_DIR", "/app/data")
os.makedirs(BASE_DIR, exist_ok=True)
DATABASE_PATH = os.path.join(BASE_DIR, "brewora.db")


def get_db_connection():
    """Create and return a SQLite connection with dictionary-like row access."""
    conn = sqlite3.connect(DATABASE_PATH)
    # sqlite3.Row lets us access columns by name (e.g., row["name"])
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create database tables if they do not exist and seed initial coffee products."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # 1. Products table
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            slug TEXT UNIQUE NOT NULL,
            category TEXT NOT NULL,
            category_label TEXT NOT NULL,
            roast_level TEXT NOT NULL,
            origin TEXT NOT NULL,
            tasting_notes TEXT NOT NULL,
            description TEXT NOT NULL,
            price_inr INTEGER NOT NULL,
            weight_grams INTEGER NOT NULL DEFAULT 250,
            image_url TEXT NOT NULL,
            badge TEXT DEFAULT ''
        )
        """
    )

    # 2. Newsletter subscribers table
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS subscribers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )

    # 3. Contact form messages table
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )

    conn.commit()
    seed_products(conn)
    conn.close()


def seed_products(conn):
    """Insert the six signature BREWORA coffee products if the table is empty."""
    cursor = conn.cursor()
    existing_count = cursor.execute("SELECT COUNT(*) FROM products").fetchone()[0]

    if existing_count > 0:
        return

    signature_products = [
        (
            "Midnight Espresso",
            "midnight-espresso",
            "espresso",
            "Espresso",
            "Dark Roast",
            "Chikmagalur & Sumatra",
            "Dark Cacao, Toasted Walnut, Molasses",
            "Bold, syrupy, and unapologetically rich. Slow-roasted in small batches for thick golden crema and a lingering dark chocolate finish.",
            749,
            250,
            "/static/images/product-midnight-espresso.jpg",
            "Signature",
        ),
        (
            "Golden Caramel Roast",
            "golden-caramel-roast",
            "flavoured",
            "Flavoured Coffee",
            "Medium Roast",
            "Coorg & Brazilian Bourbon",
            "Salted Caramel, Burnt Sugar, Warm Toffee",
            "Velvety medium-roast Arabica infused with natural Madagascar vanilla and golden caramel essence for effortless café-style mornings.",
            799,
            250,
            "/static/images/product-golden-caramel.jpg",
            "Bestseller",
        ),
        (
            "Highland Arabica",
            "highland-arabica",
            "arabica",
            "Arabica",
            "Medium-Light Roast",
            "Nilgiris High Range (1,650m)",
            "Bergamot, Wild Honey, Roasted Almond",
            "Single-estate high-altitude washed Arabica beans. Crisp, floral, and remarkably balanced—crafted for pour-over purists.",
            899,
            250,
            "/static/images/product-highland-arabica.jpg",
            "Single Origin",
        ),
        (
            "Velvet Mocha",
            "velvet-mocha",
            "flavoured",
            "Flavoured Coffee",
            "Medium-Dark Roast",
            "Baba Budangiri & Belgian Cacao",
            "Silky Cacao, Espresso Fudge, Warm Spice",
            "An indulgent marriage of rich Indian Arabica and stone-ground dark cacao notes, yielding a lush, dessert-like cup without added sugar.",
            849,
            250,
            "/static/images/product-velvet-mocha.jpg",
            "Chef's Pick",
        ),
        (
            "Dark Forest Blend",
            "dark-forest-blend",
            "blends",
            "Blends",
            "Dark Roast",
            "Wayanad & Ethiopian Yirgacheffe",
            "Black Cherry, Roasted Cedar, Dark Chocolate",
            "A complex house blend combining shade-grown Western Ghats depth with bright African berry undertones for all-day versatility.",
            779,
            250,
            "/static/images/product-dark-forest.jpg",
            "House Blend",
        ),
        (
            "Sunrise Hazelnut",
            "sunrise-hazelnut",
            "flavoured",
            "Flavoured Coffee",
            "Medium Roast",
            "Karnataka Estate & Piedmont Hazelnut",
            "Toasted Hazelnut, Sweet Cream, Milk Chocolate",
            "Smooth, aromatic, and comforting. Crafted with nutty medium-roast beans and natural roasted hazelnut notes for gentle morning rituals.",
            799,
            250,
            "/static/images/product-sunrise-hazelnut.jpg",
            "Morning Ritual",
        ),
    ]

    cursor.executemany(
        """
        INSERT INTO products (
            name, slug, category, category_label, roast_level, origin,
            tasting_notes, description, price_inr, weight_grams, image_url, badge
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        signature_products,
    )
    conn.commit()


# ---------------------------------------------------------------------------
# READ Operations
# ---------------------------------------------------------------------------

def get_all_products(category=None):
    """Fetch all coffee products, or filter by category slug when provided."""
    conn = get_db_connection()
    if category and category.lower() != "all":
        rows = conn.execute(
            "SELECT * FROM products WHERE LOWER(category) = LOWER(?) ORDER BY id ASC",
            (category.strip(),),
        ).fetchall()
    else:
        rows = conn.execute("SELECT * FROM products ORDER BY id ASC").fetchall()
    conn.close()
    return [dict(row) for row in rows]


def get_product_by_id(product_id):
    """Fetch a single product dictionary by its numeric ID."""
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    conn.close()
    return dict(row) if row else None


# ---------------------------------------------------------------------------
# CREATE Operations (Newsletter & Contact)
# ---------------------------------------------------------------------------

def add_subscriber(email):
    """
    Save a new newsletter subscriber email.
    Returns (success: bool, message: str, status_code: int).
    """
    clean_email = email.strip().lower()
    timestamp = datetime.now(timezone.utc).isoformat()
    conn = get_db_connection()

    try:
        conn.execute(
            "INSERT INTO subscribers (email, created_at) VALUES (?, ?)",
            (clean_email, timestamp),
        )
        conn.commit()
        return True, "Welcome to BREWORA. Your morning ritual dispatch is confirmed.", 201
    except sqlite3.IntegrityError:
        return False, "This email is already subscribed to the BREWORA dispatch.", 409
    finally:
        conn.close()


def add_contact_message(name, email, subject, message):
    """Save a validated contact form submission into SQLite."""
    timestamp = datetime.now(timezone.utc).isoformat()
    conn = get_db_connection()

    cursor = conn.execute(
        """
        INSERT INTO contact_messages (name, email, subject, message, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (name.strip(), email.strip().lower(), subject.strip(), message.strip(), timestamp),
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return new_id

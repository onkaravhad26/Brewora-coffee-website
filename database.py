"""
BREWORA Coffee - MySQL Database Module
Uses MySQL Connector/Python.
"""

import os
import time
import mysql.connector
from mysql.connector import Error, IntegrityError
from datetime import datetime, timezone

DB_CONFIG = {
    "host": os.environ.get("DB_HOST", "db"),
    "port": int(os.environ.get("DB_PORT", "3306")),
    "user": os.environ.get("DB_USER", "brewora_user"),
    "password": os.environ["DB_PASSWORD"],
    "database": os.environ.get("DB_NAME", "brewora"),
}


def get_db_connection():
    """Connect to MySQL, retrying briefly while the database starts."""
    last_error = None
    for _ in range(30):
        try:
            return mysql.connector.connect(**DB_CONFIG)
        except Error as exc:
            last_error = exc
            time.sleep(2)
    raise last_error


def init_db():
    """Create BREWORA tables and insert the six starter products if empty."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS products (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(150) NOT NULL,
            slug VARCHAR(160) NOT NULL UNIQUE,
            category VARCHAR(80) NOT NULL,
            category_label VARCHAR(100) NOT NULL,
            roast_level VARCHAR(80) NOT NULL,
            origin VARCHAR(180) NOT NULL,
            tasting_notes TEXT NOT NULL,
            description TEXT NOT NULL,
            price_inr INT NOT NULL,
            weight_grams INT NOT NULL DEFAULT 250,
            image_url VARCHAR(500) NOT NULL,
            badge VARCHAR(100) DEFAULT ''
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS subscribers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(254) NOT NULL UNIQUE,
            created_at VARCHAR(40) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(254) NOT NULL,
            subject VARCHAR(150) NOT NULL,
            message TEXT NOT NULL,
            created_at VARCHAR(40) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    conn.commit()
    cursor.execute("SELECT COUNT(*) FROM products")
    count = cursor.fetchone()[0]

    if count == 0:
        products = [
            ("Midnight Espresso", "midnight-espresso", "espresso", "Espresso", "Dark Roast",
             "Chikmagalur & Sumatra", "Dark Cacao, Toasted Walnut, Molasses",
             "Bold, syrupy, and unapologetically rich. Slow-roasted in small batches for thick golden crema and a lingering dark chocolate finish.",
             749, 250, "/static/images/product-midnight-espresso.jpg", "Signature"),
            ("Golden Caramel Roast", "golden-caramel-roast", "flavoured", "Flavoured Coffee", "Medium Roast",
             "Coorg & Brazilian Bourbon", "Salted Caramel, Burnt Sugar, Warm Toffee",
             "Velvety medium-roast Arabica infused with natural Madagascar vanilla and golden caramel essence for effortless café-style mornings.",
             799, 250, "/static/images/product-golden-caramel.jpg", "Bestseller"),
            ("Highland Arabica", "highland-arabica", "arabica", "Arabica", "Medium-Light Roast",
             "Nilgiris High Range (1,650m)", "Bergamot, Wild Honey, Roasted Almond",
             "Single-estate high-altitude washed Arabica beans. Crisp, floral, and remarkably balanced—crafted for pour-over purists.",
             899, 250, "/static/images/product-highland-arabica.jpg", "Single Origin"),
            ("Velvet Mocha", "velvet-mocha", "flavoured", "Flavoured Coffee", "Medium-Dark Roast",
             "Baba Budangiri & Belgian Cacao", "Silky Cacao, Espresso Fudge, Warm Spice",
             "An indulgent marriage of rich Indian Arabica and stone-ground dark cacao notes, yielding a lush, dessert-like cup without added sugar.",
             849, 250, "/static/images/product-velvet-mocha.jpg", "Chef's Pick"),
            ("Dark Forest Blend", "dark-forest-blend", "blends", "Blends", "Dark Roast",
             "Wayanad & Ethiopian Yirgacheffe", "Black Cherry, Roasted Cedar, Dark Chocolate",
             "A complex house blend combining shade-grown Western Ghats depth with bright African berry undertones for all-day versatility.",
             779, 250, "/static/images/product-dark-forest.jpg", "House Blend"),
            ("Sunrise Hazelnut", "sunrise-hazelnut", "flavoured", "Flavoured Coffee", "Medium Roast",
             "Karnataka Estate & Piedmont Hazelnut", "Toasted Hazelnut, Sweet Cream, Milk Chocolate",
             "Smooth, aromatic, and comforting. Crafted with nutty medium-roast beans and natural roasted hazelnut notes for gentle morning rituals.",
             799, 250, "/static/images/product-sunrise-hazelnut.jpg", "Morning Ritual"),
        ]
        cursor.executemany("""
            INSERT INTO products
            (name, slug, category, category_label, roast_level, origin, tasting_notes,
             description, price_inr, weight_grams, image_url, badge)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, products)
        conn.commit()

    cursor.close()
    conn.close()


def get_all_products(category=None):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    if category and category.lower() != "all":
        cursor.execute(
            "SELECT * FROM products WHERE LOWER(category) = LOWER(%s) ORDER BY id ASC",
            (category.strip(),),
        )
    else:
        cursor.execute("SELECT * FROM products ORDER BY id ASC")
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return rows


def get_product_by_id(product_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM products WHERE id = %s", (product_id,))
    row = cursor.fetchone()
    cursor.close()
    conn.close()
    return row


def add_subscriber(email):
    clean_email = email.strip().lower()
    timestamp = datetime.now(timezone.utc).isoformat()
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO subscribers (email, created_at) VALUES (%s, %s)",
            (clean_email, timestamp),
        )
        conn.commit()
        return True, "Welcome to BREWORA. Your morning ritual dispatch is confirmed.", 201
    except IntegrityError:
        return False, "This email is already subscribed to the BREWORA dispatch.", 409
    finally:
        cursor.close()
        conn.close()


def add_contact_message(name, email, subject, message):
    timestamp = datetime.now(timezone.utc).isoformat()
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT INTO contact_messages (name, email, subject, message, created_at)
            VALUES (%s, %s, %s, %s, %s)
        """, (name.strip(), email.strip().lower(), subject.strip(), message.strip(), timestamp))
        conn.commit()
        return cursor.lastrowid
    finally:
        cursor.close()
        conn.close()


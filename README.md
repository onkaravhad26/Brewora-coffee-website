# BREWORA — Crafted for the Moments That Matter

A premium, responsive promotional coffee brand website built with **HTML5, CSS3, Vanilla JavaScript (ES6+), Python (Flask), and SQLite**.

## Project Structure

```
BREWORA/
├── app.py                  # Flask server & REST API endpoints
├── database.py             # SQLite initialization, schema & CRUD helpers
├── requirements.txt        # Python dependencies
├── README.md               # Project documentation & setup instructions
├── brewora.db              # Auto-generated SQLite database (created on first run)
├── templates/
│   └── index.html          # Semantic Jinja2 HTML5 template
└── static/
    ├── css/
    │   └── style.css       # Editorial design system, grid/flex layouts & animations
    ├── js/
    │   └── script.js       # Filtering, brewing guide, slider, Fetch APIs & UI interactions
    ├── images/             # High-resolution coffee brand photography
    └── icons/
        └── favicon.svg     # Custom BREWORA vector favicon
```

## Features

- **Editorial Brand Experience**: Full-screen parallax hero, floating coffee bean micro-animations, split-layout brand story, and an immersive Coffee Experience gallery.
- **Dynamic Coffee Collection**: Six signature Indian & international coffee offerings priced in INR (`₹`), with instant category filtering backed by `/api/products` and interactive quick-view tasting modals.
- **Interactive Brewing Guide**: Switch between French Press, Espresso, Pour Over, and Cold Brew to view ratio, brew time, water temperature, and step-by-step instructions (persisted via `localStorage`).
- **Customer Testimonials Carousel**: Auto-advancing slider with manual previous/next controls, dot indicators, and keyboard support.
- **Full-Stack Newsletter & Contact Forms**: Frontend validation + Fetch API integration with `/api/subscribe` and `/api/contact`, storing records in SQLite with duplicate-email handling and toast notifications.

## Local Setup & Running Instructions

1. **Navigate into the project directory**:
   ```bash
   cd BREWORA
   ```

2. **(Optional) Create and activate a virtual environment**:
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the Flask development server**:
   ```bash
   python app.py
   ```

5. **Open in your browser**:
   Visit [http://127.0.0.1:5000](http://127.0.0.1:5000)

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Renders the BREWORA homepage |
| `GET` | `/api/products` | Returns all products in JSON (supports `?category=espresso\|arabica\|blends\|flavoured`) |
| `GET` | `/api/products/<id>` | Returns a single product by ID |
| `POST` | `/api/subscribe` | Validates and stores a newsletter email in SQLite |
| `POST` | `/api/contact` | Validates and stores a contact form inquiry in SQLite |

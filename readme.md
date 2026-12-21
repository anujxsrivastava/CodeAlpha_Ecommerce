# Django Store

[![CI](https://github.com/anujxsrivastava/CodeAlpha_Ecommerce/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/anujxsrivastava/CodeAlpha_Ecommerce/actions/workflows/ci.yml)

A shopping app built during my CodeAlpha internship. Browse products, save items to a wishlist, edit quantities in a cart and try the checkout flow with sample data.

## Run locally

Activate a Python 3.12+ virtual environment. Review the [Django settings](ecommerce/settings.py) and use a disposable local SQLite database.

    python -m pip install "Django>=6,<7" Pillow
    python manage.py check
    python manage.py migrate
    python manage.py runserver

Open http://127.0.0.1:8000/. Use sample products and test details at checkout.

## Check the shopping flow

1. Find a product and save it to the wishlist.
2. Add two units to the cart and check the subtotal against the product price.
3. Reduce the quantity to one and verify the new total before checkout.
4. Check the order details and confirm that the cart reflects the completed order.

## Project structure

[manage.py](manage.py) starts the Django commands. The [ecommerce package](ecommerce/) contains project configuration. Run tests with `python manage.py test`.

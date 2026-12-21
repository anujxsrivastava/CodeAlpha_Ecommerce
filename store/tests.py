from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .models import CartItem, Order, Product


class CartCheckoutTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="ci-shopper", password="synthetic-test-password")
        self.product = Product.objects.create(name="Test product", price=Decimal("12.50"), stock=3)

    def test_guest_cannot_add_products(self):
        response = self.client.post(reverse("cart_add", args=[self.product.pk]))
        self.assertEqual(response.status_code, 302)
        self.assertIn(reverse("login"), response.url)
        self.assertFalse(CartItem.objects.exists())

    def test_stock_limit_and_checkout_persist_order(self):
        self.client.force_login(self.user)
        for _ in range(4):
            self.client.post(reverse("cart_add", args=[self.product.pk]))
        self.assertEqual(CartItem.objects.get().quantity, 3)
        session = self.client.session
        session["checkout_shipping"] = {"address": "Synthetic address"}
        session["checkout_payment_method"] = Order.PaymentMethod.COD
        session.save()
        response = self.client.post(reverse("place_order"))
        self.assertEqual(response.status_code, 200)
        order = Order.objects.get(user=self.user)
        self.assertEqual(order.items.get().quantity, 3)
        self.assertEqual(order.items.get().price, Decimal("12.50"))
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 0)
        self.assertFalse(CartItem.objects.exists())
        self.assertEqual(order.status, Order.Status.PENDING)

    def test_product_detail_and_cart_remove(self):
        self.client.force_login(self.user)
        self.assertContains(self.client.get(reverse("product_detail", args=[self.product.pk])), "Test product")
        self.client.post(reverse("cart_add", args=[self.product.pk]))
        self.client.post(reverse("cart_remove", args=[self.product.pk]))
        self.assertFalse(CartItem.objects.exists())

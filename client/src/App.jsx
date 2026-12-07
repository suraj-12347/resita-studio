import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Page1 from "./pages/Page1";
import Page2 from "./pages/Page2";
import ProductPage from "./pages/ProductMobile";
import Mobile from "./pages/Mobile";
import CategoriesPage from "./pages/CategoriesPageMobile";
import ProductDetails from "./components/ProductDetails";
import Cart from "./pages/Cart";
import Wishlist from "./pages/WishList";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Account from "./pages/Account";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import Navbar from "./components/Navbar";
import AdminRoutes from "./admin/routes/AdminRoutes";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

function CustomerLayout() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Page1 />} />
        <Route path="/products" element={<ProductPage />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/category" element={<CategoriesPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/account" element={<Account />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:orderId" element={<OrderDetails />} />
        <Route path="/home-mobile" element={<Mobile><Page2 /></Mobile>} />
        <Route path="*" element={<main className="p-20 text-center">Page not found</main>} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="/*" element={<CustomerLayout />} />
        <Route path="/page2" element={<Page2/>} />
      </Routes>
    </BrowserRouter>
  );
}

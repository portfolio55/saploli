import { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ConfigProvider } from "@/context/ConfigProvider";
import { CurrencyProvider } from "@/context/CurrencyProvider";
import { I18nProvider, useI18n } from "@/i18n/I18nProvider";
import { AuthProvider } from "@/context/AuthProvider";
import { CartProvider } from "@/context/CartProvider";
import { Layout } from "@/components/layout/Layout";
import { STATIC_PAGES } from "@/i18n/legal";
import Home from "@/pages/Home";
import Shop from "@/pages/Shop";
import Product from "@/pages/Product";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import OrderSuccess from "@/pages/OrderSuccess";
import Account from "@/pages/Account";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import StaticPage from "@/pages/StaticPage";
import NotFound from "@/pages/NotFound";
import AdminApp from "@/admin/AdminApp";

function LangRoutes({ lang }) {
  const { setLang } = useI18n();
  useEffect(() => { setLang(lang); }, [lang, setLang]);
  return (
    <Layout>
      <Routes>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:category" element={<Shop />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="order/success" element={<OrderSuccess />} />
        <Route path="account" element={<Account />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        {STATIC_PAGES.map((p) => <Route key={p} path={p} element={<StaticPage page={p} />} />)}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <ConfigProvider>
      <CurrencyProvider>
        <I18nProvider>
          <AuthProvider>
            <CartProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/admin/*" element={<AdminApp />} />
                  <Route path="/en/*" element={<LangRoutes lang="en" />} />
                  <Route path="/fr/*" element={<LangRoutes lang="fr" />} />
                  <Route path="/de/*" element={<LangRoutes lang="de" />} />
                  <Route path="/es/*" element={<LangRoutes lang="es" />} />
                  <Route path="/*" element={<LangRoutes lang="it" />} />
                </Routes>
              </BrowserRouter>
            </CartProvider>
          </AuthProvider>
        </I18nProvider>
      </CurrencyProvider>
    </ConfigProvider>
  );
}

export default App;

import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import HomeComponent from "./components/HomeComponent.jsx";
import AdminDashboard from "./components/Admin/AdminDashboard";
import AdminHome from "./components/Admin/AdminHome";
import UsersTable from "./components/Admin/UsersTable";
import ItemsList from "./components/Admin/ItemsList";
import CategoryPage from "./components/Admin/pages/Category";
import Browse from "./pages/Browse";
import Login from "./Auth/Login.jsx";
import Register from "./Auth/Register.jsx";
import ForgotPassword from "./Auth/ForgotPassword.jsx";
import ResetPassword from "./Auth/ResetPassword.jsx";
import ItemDetail from "./pages/ItemDetail.jsx";
import UserProfile from "./pages/UserProfile.jsx";
import AddItem from "./pages/AddItem.jsx";

function RouterComponent() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<HomeComponent />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/item/:id" element={<ItemDetail />} />
  <Route path="/add-item" element={<AddItem />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/admin/*" element={<AdminDashboard />}>
          <Route index element={<AdminHome />} />
          <Route path="users" element={<UsersTable />} />
          <Route path="categories" element={<CategoryPage />} />
          <Route path="products" element={<div className="p-4">Products (placeholder)</div>} />
          <Route path="items" element={<ItemsList />} />
          <Route path="settings" element={<div className="p-4">Settings (placeholder)</div>} />
        </Route>
      </Routes>
    </div>
  );
}

export default RouterComponent;

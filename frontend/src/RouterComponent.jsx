import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import HomeComponent from "./components/HomeComponent.jsx";
import AdminDashboard from "./components/Admin/AdminDashboard";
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
        <Route path="/admin/*" element={<AdminDashboard />} />
      </Routes>
    </div>
  );
}

export default RouterComponent;

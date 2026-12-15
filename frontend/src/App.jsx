import { Routes, Route, BrowserRouter } from "react-router-dom";
import AllListingsPage from "./pages/AllListingsPage";
import NewListingPage from "./pages/NewListingPage";
import ShowListingPage from "./pages/ShowListingPage";
import EditListingForm from "./components/listing/EditListingForm";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthPage from "./pages/AuthPage";
import ListingForm from "./components/listing/ListingForm";
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route element={<Layout />}>
          {/* Public Routes */}
          <Route path="/" element={<AllListingsPage />} />
          <Route path="/:id" element={<ShowListingPage />} />

          {/* Protected Routes (Logged-in users only) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/new" element={<ListingForm />} />
            <Route path="/:id/edit" element={<EditListingForm />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

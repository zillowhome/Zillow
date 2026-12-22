import { Route, Routes } from "react-router-dom";
import { FavoritesProvider } from "./favorites/FavoritesContext";
import { SearchProvider } from "./search/SearchContext";
import { AuthProvider } from "./auth/AuthContext";
import Header from "./components/Header";
import HomePage from "./home/HomePage";
import SearchPage from "./search/SearchPage";
import ListingDetailPage from "./listing/ListingDetailPage";
import FavoritesPage from "./favorites/FavoritesPage";
import BuyPage from "./pages/BuyPage";
import RentPage from "./pages/RentPage";
import NewConstructionPage from "./pages/NewConstructionPage";
import AgentsPage from "./pages/AgentsPage";
import AgentDetailPage from "./pages/AgentDetailPage";
import SellPage from "./pages/SellPage";
import MortgagePage from "./pages/MortgagePage";
import AffordabilityPage from "./pages/AffordabilityPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AccountLayout, { AccountOverview } from "./account/AccountLayout";
import SavedHomesPage from "./account/SavedHomesPage";
import ChatsPage from "./account/ChatsPage";
import AccountSettingsPage from "./account/AccountSettingsPage";
import AdminLayout from "./admin/AdminLayout";
import AdminShell from "./admin/AdminShell";
import AdminOverview from "./admin/AdminOverview";
import AdminProperties from "./admin/AdminProperties";
import ListingEditor from "./admin/ListingEditor";
import AdminUsers from "./admin/AdminUsers";
import AdminChats from "./admin/AdminChats";

export default function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <SearchProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/buy" element={<BuyPage />} />
                <Route path="/rent" element={<RentPage />} />
                <Route path="/new-construction" element={<NewConstructionPage />} />
                <Route path="/agents" element={<AgentsPage />} />
                <Route path="/agents/:slug" element={<AgentDetailPage />} />
                <Route path="/sell" element={<SellPage />} />
                <Route path="/mortgage" element={<MortgagePage />} />
                <Route path="/affordability" element={<AffordabilityPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/property/:slug" element={<ListingDetailPage />} />
                <Route path="/listing/:id" element={<ListingDetailPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/account" element={<AccountLayout />}>
                  <Route index element={<AccountOverview />} />
                  <Route path="saved-homes" element={<SavedHomesPage />} />
                  <Route path="chats" element={<ChatsPage />} />
                  <Route path="settings" element={<AccountSettingsPage />} />
                </Route>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route element={<AdminShell />}>
                    <Route index element={<AdminOverview />} />
                    <Route path="properties" element={<AdminProperties />} />
                    <Route path="properties/new" element={<ListingEditor />} />
                    <Route path="properties/:id/edit" element={<ListingEditor />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="chats" element={<AdminChats />} />
                  </Route>
                </Route>
              </Routes>
            </main>
          </div>
        </SearchProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

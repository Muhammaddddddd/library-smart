import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import StudentProfile from "./pages/StudentProfile";
import LibrarianProfile from "./pages/LibrarianProfile";
import Home from "./pages/Home";
import Books from "./pages/Books";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { CartProvider } from "./context/CartContext";
import "./styles.css";
import Cart from "./pages/Cart";
import BookDetails from "./pages/BookDetails";
import Reservations from "./pages/Reservations";
import MyReservations from "./pages/MyReservations";
import AddBook from "./pages/AddBook";
import EditBook from "./pages/EditBook";
import { ROLES } from "./constants";

function App() {
  return (
     <BrowserRouter>
      <CartProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/student-profile" element={<StudentProfile />} />
          <Route path="/librarian-profile" element={<LibrarianProfile />} />
          <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/books" element={<ProtectedRoute><Books /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute role={ROLES.STUDENT}><Cart /></ProtectedRoute>} />
<Route path="/reservations" element={<ProtectedRoute role={ROLES.LIBRARIAN}><Reservations /></ProtectedRoute>} />
          <Route path="/requests" element={<Navigate to="/reservations" replace />} />
          <Route path="/my-reservations" element={<ProtectedRoute role={ROLES.STUDENT}><MyReservations /></ProtectedRoute>} />
          <Route path="/books/new" element={<ProtectedRoute role={ROLES.LIBRARIAN}><AddBook /></ProtectedRoute>} />
          <Route path="/books/:id/edit" element={<ProtectedRoute role={ROLES.LIBRARIAN}><EditBook /></ProtectedRoute>} />
          <Route path="/books/:id" element={<ProtectedRoute><BookDetails /></ProtectedRoute>} />
        </Routes>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
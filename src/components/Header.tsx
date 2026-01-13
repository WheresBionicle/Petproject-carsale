import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux-toolkit/store";
import { logout } from "../redux-toolkit/mainSlice";
import { Button } from "antd";
import { UserOutlined, LogoutOutlined } from "@ant-design/icons";

export default function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.main);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-green-600">
            Skrillex Cars
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-green-600 transition">
              Главная
            </Link>
            <Link to="/catalog" className="text-gray-700 hover:text-green-600 transition">
              Каталог
            </Link>
            <Link to="/news" className="text-gray-700 hover:text-green-600 transition">
              Новости
            </Link>
            {isAuthenticated && (
              <>
                <Link to="/account" className="text-gray-700 hover:text-green-600 transition">
                  Личный кабинет
                </Link>
                {/* Показываем админ панель только для администратора */}
                {(((user as any)?.login?.toLowerCase() === "admin") || 
                  (user?.email?.toLowerCase() === "admin@autosalon.com")) && (
                  <Link to="/admin" className="text-gray-700 hover:text-green-600 transition">
                    Админ панель
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center space-x-2">
                  <UserOutlined />
                  <span className="text-gray-700">{user?.name}</span>
                </div>
                <Button 
                  type="default" 
                  icon={<LogoutOutlined />}
                  onClick={handleLogout}
                >
                  Выйти
                </Button>
              </>
            ) : (
              <>
                <Button type="default" onClick={() => navigate("/login")}>
                  Войти
                </Button>
                <Button type="primary" onClick={() => navigate("/register")}>
                  Регистрация
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}




import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">Skrillex Cars</h3>
            <p className="text-gray-400">
              Ваш надежный партнер в выборе автомобиля мечты
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Навигация</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition">
                  Главная
                </Link>
              </li>
              <li>
                <Link to="/catalog" className="text-gray-400 hover:text-white transition">
                  Каталог
                </Link>
              </li>
              <li>
                <Link to="/news" className="text-gray-400 hover:text-white transition">
                  Новости
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Контакты</h4>
            <ul className="space-y-2 text-gray-400">
              <li>Телефон: +7 (999) 123-45-67</li>
              <li>Email: info@autosalon.ru</li>
              <li>Адрес: г. Санкт-Петербург, ул. Варшавская, д. 11</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-4 text-center text-gray-400">
          <p>&copy; 2025 Skrillex Cars. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}





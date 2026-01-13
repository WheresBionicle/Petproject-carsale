import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../redux-toolkit/store";
import { Button, Card } from "antd";
import { SafetyOutlined, CustomerServiceOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { getCarSvgPlaceholder, getCarImageUrls } from "../utils/imageUtils";
import { useState } from "react";


function CarImageWithFallback({ brand, model, customImage }: { brand: string; model: string; customImage?: string }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const imageUrls = customImage ? [customImage] : getCarImageUrls(brand, model);
  const svgFallback = getCarSvgPlaceholder(brand, model);

  const handleError = () => {
    if (currentImageIndex < imageUrls.length - 1) {
      
      setCurrentImageIndex(currentImageIndex + 1);
    } else {
      
      const img = document.querySelector(`img[data-car-home="${brand}-${model}"]`) as HTMLImageElement;
      if (img && !img.src.includes('data:image/svg')) {
        img.src = svgFallback;
      }
    }
  };

  return (
    <img
      data-car-home={`${brand}-${model}`}
      src={imageUrls[currentImageIndex]}
      alt={`${brand} ${model}`}
      className="w-full h-full object-cover"
      loading="lazy"
      onError={handleError}
    />
  );
}

export default function HomePage() {
  const { cars } = useSelector((state: RootState) => state.main);
  const featuredCars = cars.filter(car => car.available).slice(0, 3);

  return (
    <div className="min-h-screen">
      {/* About Section */}
      <section className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl font-bold mb-6 text-center text-gray-800">
              Skrillex Cars
            </h1>
            <div className="text-lg text-gray-700 space-y-4 bg-gray-50 border border-gray-200 rounded-lg p-8 text-justify">
              <p>
                Добро пожаловать в Skrillex Cars — ваш надёжный партнёр в мире автомобилей. 
                Мы предлагаем широкий выбор качественных автомобилей различных марок и моделей.
              </p>
              <p>
                Наш автосалон специализируется на продаже новых и подержанных автомобилей, 
                предоставляя клиентам прозрачные условия сделки и профессиональное обслуживание.
              </p>
              <p>
                Мы гарантируем качество каждого автомобиля, проходящего через наш салон, 
                и готовы помочь вам найти идеальный автомобиль, соответствующий вашим потребностям и бюджету.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Почему выбирают нас
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center">
              <SafetyOutlined className="text-5xl text-green-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Гарантия качества</h3>
              <p className="text-gray-600">
                Все автомобили проходят тщательную проверку перед продажей
              </p>
            </Card>
            <Card className="text-center">
              <CustomerServiceOutlined className="text-5xl text-green-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Профессиональная поддержка</h3>
              <p className="text-gray-600">
                Наши специалисты помогут выбрать идеальный автомобиль
              </p>
            </Card>
            <Card className="text-center">
              <CheckCircleOutlined className="text-5xl text-green-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Прозрачные условия</h3>
              <p className="text-gray-600">
                Честные цены и понятные условия бронирования
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      {featuredCars.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
              Рекомендуемые автомобили
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredCars.map((car) => (
                <Card
                  key={car.id}
                  hoverable
                  cover={
                    <div className="h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
                      <CarImageWithFallback 
                        brand={car.brand} 
                        model={car.model} 
                        customImage={car.image}
                      />
                    </div>
                  }
                  actions={[
                    <Link to={`/catalog/${car.id}`} key="view">
                      <Button type="primary">Подробнее</Button>
                    </Link>,
                  ]}
                >
                  <Card.Meta
                    title={`${car.brand} ${car.model}`}
                    description={
                      <div>
                        <p className="text-gray-600">{car.year} год</p>
                        <p className="text-lg font-bold text-green-600 mt-2">
                          {car.price.toLocaleString()} ₽
                        </p>
                      </div>
                    }
                  />
                </Card>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link to="/catalog">
                <Button size="large" type="primary">
                  Смотреть все автомобили
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}





import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux-toolkit/store";
import { setCars } from "../redux-toolkit/mainSlice";
import { Card, Input, Select, Button, Empty, message } from "antd";
import { CarOutlined, SearchOutlined } from "@ant-design/icons";
import { Car } from "../interface/interface";
import { apiService } from "../services/api";
import { getCarImageUrl, getCarSvgPlaceholder, getCarImageUrls } from "../utils/imageUtils";

const { Option } = Select;


function CarImageWithFallback({ brand, model, customImage }: { brand: string; model: string; customImage?: string }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const imageUrls = customImage ? [customImage] : getCarImageUrls(brand, model);
  const svgFallback = getCarSvgPlaceholder(brand, model);

  const handleError = () => {
    if (currentImageIndex < imageUrls.length - 1) {
      
      setCurrentImageIndex(currentImageIndex + 1);
    } else {
      
      const img = document.querySelector(`img[data-car="${brand}-${model}"]`) as HTMLImageElement;
      if (img && !img.src.includes('data:image/svg')) {
        img.src = svgFallback;
      }
    }
  };

  return (
    <img
      data-car={`${brand}-${model}`}
      src={imageUrls[currentImageIndex]}
      alt={`${brand} ${model}`}
      className="w-full h-full object-cover"
      loading="lazy"
      onError={handleError}
    />
  );
}

export default function CatalogPage() {
  const dispatch = useDispatch();
  const { cars } = useSelector((state: RootState) => state.main);
  const [filteredCars, setFilteredCars] = useState<Car[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [brandFilter, setBrandFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<string>("all");

  useEffect(() => {
    // Загружаем автомобили из API
    const loadCars = async () => {
      try {
        const carsData = await apiService.getCars();
        // Преобразуем данные из API в формат Car
        const transformedCars: Car[] = carsData.map((car: any) => ({
          id: car.id.toString(),
          brand: car.model?.brand?.name || "Неизвестно",
          model: car.model?.model_name || "Неизвестно",
          year: parseInt(car.model?.car_year || "2023"),
          price: car.price || 0,
          mileage: 0, 
          fuelType: "Бензин" as const, 
          transmission: "Автомат" as const, 
          color: "", 
          description: `${car.trim?.trim_type || ""} комплектация`,
          image: "",
          available: true,
          // Сохраняем model_id для бронирования
          model_id: car.model_id || car.model?.id,
        } as Car & { model_id?: number }));
        dispatch(setCars(transformedCars));
      } catch (error) {
        console.error("Ошибка загрузки автомобилей:", error);
        message.error("Не удалось загрузить автомобили");
      }
    };
    loadCars();
  }, [dispatch]);

  useEffect(() => {
    let filtered = [...cars];

    if (searchTerm) {
      filtered = filtered.filter(
        (car) =>
          car.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
          car.model.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (brandFilter !== "all") {
      filtered = filtered.filter((car) => car.brand === brandFilter);
    }

    if (yearFilter !== "all") {
      filtered = filtered.filter((car) => car.year.toString() === yearFilter);
    }

    if (priceRange !== "all") {
      const [min, max] = priceRange.split("-").map(Number);
      if (max) {
        filtered = filtered.filter(
          (car) => car.price >= min * 1000000 && car.price <= max * 1000000
        );
      } else {
        filtered = filtered.filter((car) => car.price >= min * 1000000);
      }
    }

    setFilteredCars(filtered);
  }, [cars, searchTerm, brandFilter, yearFilter, priceRange]);

  const uniqueBrands = Array.from(new Set(cars.map((car) => car.brand)));
  const uniqueYears = Array.from(new Set(cars.map((car) => car.year)))
    .sort((a, b) => b - a); 

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8 text-gray-800">Каталог автомобилей</h1>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              placeholder="Поиск по марке или модели"
              prefix={<SearchOutlined />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="large"
            />

            <Select
              placeholder="Марка"
              size="large"
              value={brandFilter}
              onChange={setBrandFilter}
              allowClear
            >
              <Option value="all">Все марки</Option>
              {uniqueBrands.map((brand) => (
                <Option key={brand} value={brand}>
                  {brand}
                </Option>
              ))}
            </Select>

            <Select
              placeholder="Год выпуска"
              size="large"
              value={yearFilter}
              onChange={setYearFilter}
              allowClear
            >
              <Option value="all">Все годы</Option>
              {uniqueYears.map((year) => (
                <Option key={year} value={year.toString()}>
                  {year}
                </Option>
              ))}
            </Select>

            <Select
              placeholder="Цена"
              size="large"
              value={priceRange}
              onChange={setPriceRange}
              allowClear
            >
              <Option value="all">Любая цена</Option>
              <Option value="0-2">До 2 млн</Option>
              <Option value="2-5">2-5 млн</Option>
              <Option value="5-10">5-10 млн</Option>
              <Option value="10">От 10 млн</Option>
            </Select>
          </div>
        </div>

        {/* Cars Grid */}
        {filteredCars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCars.map((car) => (
              <Card
                key={car.id}
                hoverable
                cover={
                  <div className="h-48 bg-gray-200 flex items-center justify-center overflow-hidden relative">
                    <CarImageWithFallback 
                      brand={car.brand} 
                      model={car.model} 
                      customImage={car.image}
                    />
                  </div>
                }
                actions={[
                  <Link to={`/catalog/${car.id}`} key="view">
                    <Button type="primary" block>
                      Подробнее
                    </Button>
                  </Link>,
                ]}
              >
                <Card.Meta
                  title={`${car.brand} ${car.model}`}
                  description={
                    <div>
                      <p className="text-gray-600">{car.year} год • {car.mileage.toLocaleString()} км</p>
                      <p className="text-gray-600">{car.fuelType} • {car.transmission}</p>
                      <p className="text-lg font-bold text-green-600 mt-2">
                        {car.price.toLocaleString()} ₽
                      </p>
                      {!car.available && (
                        <p className="text-red-500 mt-2">Недоступен</p>
                      )}
                    </div>
                  }
                />
              </Card>
            ))}
          </div>
        ) : (
          <Empty
            description="Автомобили не найдены"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </div>
    </div>
  );
}





import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux-toolkit/store";
import { addBooking } from "../redux-toolkit/mainSlice";
import { Card, Button, DatePicker, Modal, message, Descriptions, Tag } from "antd";
import { CarOutlined, CalendarOutlined } from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";
import { Booking } from "../interface/interface";
import { apiService } from "../services/api";
import { getCarImageUrl, getCarSvgPlaceholder, getCarImageUrls } from "../utils/imageUtils";

const { RangePicker } = DatePicker;

// Компонент для загрузки изображения с поддержкой разных форматов
function CarImageWithFallback({ brand, model, customImage }: { brand: string; model: string; customImage?: string }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const imageUrls = customImage ? [customImage] : getCarImageUrls(brand, model);
  const svgFallback = getCarSvgPlaceholder(brand, model);

  const handleError = () => {
    if (currentImageIndex < imageUrls.length - 1) {
      // Пробуем следующее расширение
      setCurrentImageIndex(currentImageIndex + 1);
    } else {
      // Если все форматы не загрузились, используем SVG fallback
      const img = document.querySelector(`img[data-car-detail="${brand}-${model}"]`) as HTMLImageElement;
      if (img && !img.src.includes('data:image/svg')) {
        img.src = svgFallback;
      }
    }
  };

  return (
    <img
      data-car-detail={`${brand}-${model}`}
      src={imageUrls[currentImageIndex]}
      alt={`${brand} ${model}`}
      className="w-full h-full object-cover"
      loading="lazy"
      onError={handleError}
    />
  );
}

export default function CarDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { cars, user, isAuthenticated, bookings } = useSelector(
    (state: RootState) => state.main
  );
  const [selectedDates, setSelectedDates] = useState<[Dayjs | null, Dayjs | null]>([
    null,
    null,
  ]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isTestDriveModalVisible, setIsTestDriveModalVisible] = useState(false);
  const [testDriveDate, setTestDriveDate] = useState<Dayjs | null>(null);
  const [bookedPeriods, setBookedPeriods] = useState<Array<{
    reservation_id: number;
    start_date: string;
    end_date: string;
    status: string | null;
    status_id: number;
  }>>([]);
  const [availablePeriods, setAvailablePeriods] = useState<Array<{
    journal_id: number;
    start_date: string;
    end_date: string;
  }>>([]);

  const car = cars.find((c) => c.id === id);

  // Загружаем периоды из журнала для этого автомобиля (и свободные, и забронированные)
  useEffect(() => {
    const loadJournalPeriods = async () => {
      if (car?.id) {
        try {
          const carId = parseInt(car.id);
          console.log("Загрузка периодов из журнала для автомобиля ID:", carId);
          
          // Загружаем все периоды из журнала
          const journalResponse = await apiService.getCarJournalPeriods(carId);
          console.log("Периоды из журнала:", journalResponse);
          
          // Устанавливаем забронированные периоды
          const booked = journalResponse.booked_periods || [];
          setBookedPeriods(booked.map(p => ({
            reservation_id: p.reservation_id,
            start_date: p.start_date,
            end_date: p.end_date,
            status: p.status,
            status_id: p.status_id || 0
          })));
          
          // Устанавливаем свободные периоды
          const available = journalResponse.available_periods || [];
          setAvailablePeriods(available);
          
          console.log("Свободных периодов:", available.length);
          console.log("Забронированных периодов:", booked.length);
        } catch (error) {
          console.error("Ошибка загрузки периодов из журнала:", error);
          setBookedPeriods([]);
          setAvailablePeriods([]);
        }
      }
    };
    loadJournalPeriods();
  }, [car?.id]);

  if (!car) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <p className="text-xl">Автомобиль не найден</p>
          <Link to="/catalog">
            <Button type="primary" className="mt-4">
              Вернуться в каталог
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const handleBooking = async () => {
    if (!isAuthenticated || !user) {
      message.warning("Для бронирования необходимо войти в систему");
      navigate("/login");
      return;
    }

    if (!selectedDates[0] || !selectedDates[1]) {
      message.warning("Выберите даты бронирования");
      return;
    }

    const startDate = selectedDates[0].format("YYYY-MM-DD");
    const endDate = selectedDates[1].format("YYYY-MM-DD");

    try {
      // Получаем model_id из автомобиля
      const modelId = (car as any).model_id;
      if (!modelId) {
        message.error("Не удалось определить модель автомобиля. Пожалуйста, обновите страницу.");
        return;
      }

      // Статус по умолчанию: 1 = "Ожидает подтверждения"
      const statusId = 1;

      // Создаём бронирование на сервере
      const reservationData = {
        model_id: parseInt(modelId),
        user_id: parseInt(user.id),
        status_id: statusId,
        start_date: startDate,
        end_date: endDate,
        car_ids: car.id ? [parseInt(car.id)] : undefined, // Если есть car.id, добавляем его
      };

      const createdReservation = await apiService.createReservation(reservationData);

      // Создаём объект для локального хранения (для совместимости)
      const newBooking: Booking = {
        id: createdReservation.id?.toString() || Date.now().toString(),
        carId: car.id,
        userId: user.id,
        startDate,
        endDate,
        status: "pending",
        totalPrice: 0, // Бронирование без стоимости
        createdAt: new Date().toISOString(),
      };

      // Сохраняем в localStorage для совместимости
      const bookingsJson = localStorage.getItem("bookings");
      const allBookings: Booking[] = bookingsJson ? JSON.parse(bookingsJson) : [];
      allBookings.push(newBooking);
      localStorage.setItem("bookings", JSON.stringify(allBookings));

      // Обновляем Redux
      dispatch(addBooking(newBooking));

      message.success("Бронирование создано успешно!");
      setIsModalVisible(false);
      setSelectedDates([null, null]);
      
      // Обновляем список забронированных периодов через журнал
      try {
        const carId = parseInt(car.id);
        const response = await apiService.getCarBookedPeriods(carId);
        setBookedPeriods(response.booked_periods || []);
        console.log("Обновлены забронированные периоды после создания:", response.booked_periods);
      } catch (error) {
        console.error("Ошибка обновления списка забронированных периодов:", error);
      }
    } catch (error: any) {
      console.error("Ошибка создания бронирования:", error);
      message.error(error.message || "Не удалось создать бронирование");
    }
  };

  const handleTestDrive = async () => {
    if (!isAuthenticated || !user) {
      message.warning("Для записи на тест-драйв необходимо войти в систему");
      navigate("/login");
      return;
    }

    if (!testDriveDate) {
      message.warning("Выберите дату и время тест-драйва");
      return;
    }

    try {
      // Получаем model_id из автомобиля
      const modelId = (car as any).model_id;
      if (!modelId) {
        message.error("Не удалось определить модель автомобиля. Пожалуйста, обновите страницу.");
        return;
      }

      // Форматируем дату для API в ISO формате (YYYY-MM-DDTHH:mm:ss)
      // Pydantic ожидает ISO 8601 формат
      const formattedDate = testDriveDate.toISOString();

      // Создаём тест-драйв на сервере
      const testDriveData = {
        model_id: parseInt(modelId),
        user_id: parseInt(user.id),
        test_drive_date: formattedDate,
      };

      await apiService.createTestDrive(testDriveData);

      message.success("Запись на тест-драйв создана успешно!");
      setIsTestDriveModalVisible(false);
      setTestDriveDate(null);
    } catch (error: any) {
      console.error("Ошибка создания тест-драйва:", error);
      // Более детальное сообщение об ошибке
      let errorMessage = "Не удалось записаться на тест-драйв";
      if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.detail) {
        // Если это Pydantic validation error
        if (Array.isArray(error.detail)) {
          errorMessage = error.detail.map((e: any) => e.msg || e.message).join(', ');
        } else {
          errorMessage = error.detail;
        }
      }
      message.error(errorMessage);
    }
  };

  // Функция для проверки, забронирована ли дата через журнал
  const isDateBooked = (date: Dayjs): boolean => {
    if (!date || !date.isValid()) {
      return false;
    }
    
    if (bookedPeriods.length === 0) {
      return false;
    }
    
    const dateStr = date.format("YYYY-MM-DD");
    const checkDate = date.startOf('day');
    
    // Проверяем все забронированные периоды из журнала
    for (const period of bookedPeriods) {
      if (!period.start_date || !period.end_date) {
        continue;
      }
      
      try {
        // Парсим даты - они должны быть в формате YYYY-MM-DD
        const startStr = String(period.start_date).substring(0, 10);
        const endStr = String(period.end_date).substring(0, 10);
        
        const startDate = dayjs(startStr, "YYYY-MM-DD").startOf('day');
        const endDate = dayjs(endStr, "YYYY-MM-DD").startOf('day');
        
        if (!startDate.isValid() || !endDate.isValid()) {
          console.warn("Некорректные даты в периоде:", { period, startStr, endStr });
          continue;
        }
        
        // Проверяем, попадает ли дата в диапазон бронирования
        if (checkDate.isSameOrAfter(startDate) && checkDate.isSameOrBefore(endDate)) {
          console.log(`[BLOCKED] ✅ Дата ${dateStr} ЗАБЛОКИРОВАНА:`, {
            period: `${startDate.format('DD.MM.YYYY')} - ${endDate.format('DD.MM.YYYY')}`,
            status: period.status
          });
          return true;
        }
      } catch (error) {
        console.error("Ошибка при проверке даты:", error, period);
        continue;
      }
    }
    
    return false;
  };

  const disabledDate = (current: Dayjs | null) => {
    if (!current || !current.isValid()) {
      return false;
    }
    
    // Блокируем прошедшие даты
    const today = dayjs().startOf("day");
    if (current.isBefore(today)) {
      return true;
    }
    
    // Блокируем забронированные даты
    return isDateBooked(current);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <Link to="/catalog">
          <Button type="default" className="mb-4">
            ← Назад к каталогу
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Car Image */}
          <Card>
            <div className="h-96 bg-gray-200 flex items-center justify-center overflow-hidden rounded-lg">
              <CarImageWithFallback 
                brand={car.brand} 
                model={car.model} 
                customImage={car.image}
              />
            </div>
          </Card>

          {/* Car Details */}
          <div>
            <Card>
              <h1 className="text-3xl font-bold mb-4 text-gray-800">
                {car.brand} {car.model}
              </h1>

              <Descriptions column={1} bordered className="mb-6">
                <Descriptions.Item label="Год выпуска">{car.year}</Descriptions.Item>
                <Descriptions.Item label="Пробег">
                  {car.mileage.toLocaleString()} км
                </Descriptions.Item>
                <Descriptions.Item label="Тип топлива">
                  <Tag color="green">{car.fuelType}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Коробка передач">
                  {car.transmission}
                </Descriptions.Item>
                <Descriptions.Item label="Цвет">{car.color}</Descriptions.Item>
                <Descriptions.Item label="Описание">{car.description}</Descriptions.Item>
                <Descriptions.Item label="Статус">
                  {car.available ? (
                    <Tag color="green">Доступен</Tag>
                  ) : (
                    <Tag color="red">Недоступен</Tag>
                  )}
                </Descriptions.Item>
              </Descriptions>

              <div className="mb-6">
                <p className="text-3xl font-bold text-green-600">
                  {car.price.toLocaleString()} ₽
                </p>
              </div>

              {car.available && (
                <div className="space-y-3">
                  <Button
                    type="primary"
                    size="large"
                    icon={<CalendarOutlined />}
                    block
                    onClick={() => setIsModalVisible(true)}
                    disabled={!isAuthenticated}
                  >
                    {isAuthenticated ? "Забронировать" : "Войдите для бронирования"}
                  </Button>
                  <Button
                    type="default"
                    size="large"
                    icon={<CarOutlined />}
                    block
                    onClick={() => setIsTestDriveModalVisible(true)}
                    disabled={!isAuthenticated}
                  >
                    {isAuthenticated ? "Записаться на тест-драйв" : "Войдите для записи"}
                  </Button>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <Modal
        title="Бронирование автомобиля"
        open={isModalVisible}
        onOk={handleBooking}
        onCancel={() => {
          setIsModalVisible(false);
          setSelectedDates([null, null]);
        }}
        okText="Забронировать"
        cancelText="Отмена"
        afterOpenChange={(open) => {
          // Перезагружаем забронированные периоды через журнал при открытии модального окна
          if (open && car?.id) {
            const loadBookedPeriods = async () => {
              try {
                const carId = parseInt(car.id);
                const response = await apiService.getCarBookedPeriods(carId);
                setBookedPeriods(response.booked_periods || []);
                console.log("Перезагружены забронированные периоды при открытии модального окна:", response.booked_periods);
                console.log("Количество забронированных периодов:", response.booked_periods?.length || 0);
              } catch (error) {
                console.error("Ошибка перезагрузки забронированных периодов:", error);
              }
            };
            loadBookedPeriods();
          }
        }}
      >
        <div className="space-y-4">
          <div>
            <p className="mb-2 font-semibold">Выберите даты:</p>
            <RangePicker
              style={{ width: "100%" }}
              size="large"
              value={selectedDates}
              onChange={(dates) => {
                console.log("Выбраны даты:", dates);
                setSelectedDates(dates as [Dayjs | null, Dayjs | null]);
              }}
              disabledDate={disabledDate}
              format="DD.MM.YYYY"
              onOpenChange={(open) => {
                if (open) {
                  console.log("Календарь открыт. Забронированные периоды:", bookedPeriods);
                  console.log("Количество периодов для блокировки:", bookedPeriods.length);
                }
              }}
            />
          </div>
          
          {bookedPeriods.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
              <p className="font-semibold text-yellow-800 mb-2">
                ⚠️ Забронированные периоды (эти даты недоступны):
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-yellow-700">
                {bookedPeriods.map((period, index: number) => {
                  const start = dayjs(period.start_date);
                  const end = dayjs(period.end_date);
                  return (
                    <li key={index}>
                      <strong>
                        {start.isValid() ? start.format("DD.MM.YYYY") : period.start_date} - {end.isValid() ? end.format("DD.MM.YYYY") : period.end_date}
                      </strong>
                      {period.status && (
                        <span className="ml-2 text-xs">
                          ({period.status})
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          
          {selectedDates[0] && selectedDates[1] && (
            <div className="bg-gray-50 p-4 rounded">
              <p>
                Период бронирования: {selectedDates[1].diff(selectedDates[0], "day") + 1} {selectedDates[1].diff(selectedDates[0], "day") + 1 === 1 ? "день" : "дней"}
              </p>
            </div>
          )}
        </div>
      </Modal>

      {/* Test Drive Modal */}
      <Modal
        title="Запись на тест-драйв"
        open={isTestDriveModalVisible}
        onOk={handleTestDrive}
        onCancel={() => setIsTestDriveModalVisible(false)}
        okText="Записаться"
        cancelText="Отмена"
      >
        <div className="space-y-4">
          <div>
            <p className="mb-2 font-semibold">Выберите дату и время:</p>
            <DatePicker
              style={{ width: "100%" }}
              size="large"
              showTime={{ format: "HH:mm" }}
              value={testDriveDate}
              onChange={(date) => setTestDriveDate(date)}
              disabledDate={(current) => current && current < dayjs().startOf("day")}
              format="DD.MM.YYYY HH:mm"
              placeholder="Выберите дату и время"
            />
          </div>
          {testDriveDate && (
            <div className="bg-gray-50 p-4 rounded">
              <p className="font-semibold">
                Тест-драйв: {testDriveDate.format("DD.MM.YYYY в HH:mm")}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {car.brand} {car.model}
              </p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}





import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../redux-toolkit/store";
import { setBookings, updateUser } from "../redux-toolkit/mainSlice";
import { Booking, User } from "../interface/interface";
import { Button, Card, Empty, Form, Input, List, Tag, message, DatePicker } from "antd";
import dayjs from "dayjs";
import { Link, useNavigate } from "react-router-dom";
import { apiService } from "../services/api";

export default function AccountPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, bookings, cars } = useSelector((state: RootState) => state.main);
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [testDrives, setTestDrives] = useState<any[]>([]);
  const [loadingTestDrives, setLoadingTestDrives] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const bookingsJson = localStorage.getItem("bookings");
      if (bookingsJson) {
        const storedBookings: Booking[] = JSON.parse(bookingsJson);
        dispatch(setBookings(storedBookings));
      }

      if (user) {
        try {
          const reservations = await apiService.getReservations({ user_id: parseInt(user.id) });
          const serverBookings: Booking[] = reservations.map((r: any) => ({
            id: r.id.toString(),
            carId: r.car_ids?.[0]?.toString() || "",
            userId: r.user_id.toString(),
            startDate: r.start_date,
            endDate: r.end_date,
            status: r.status?.status_name?.toLowerCase() || "pending",
            totalPrice: 0,
            createdAt: new Date().toISOString(),
            model: r.model,
            model_id: r.model_id,
          }));
          dispatch(setBookings(serverBookings));
        } catch (error) {
          console.error("Ошибка загрузки бронирований:", error);
        }
      }

      if (user) {
        setLoadingTestDrives(true);
        try {
          const drives = await apiService.getTestDrives({ user_id: parseInt(user.id) });
          setTestDrives(drives);
        } catch (error) {
          console.error("Ошибка загрузки тест-драйвов:", error);
        } finally {
          setLoadingTestDrives(false);
        }
      }
    };

    loadData();
  }, [dispatch, user]);

  const myBookings = useMemo(() => {
    if (!user) return [];
    return bookings.filter((b) => b.userId === user.id);
  }, [bookings, user]);

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        middle_name: user.middle_name || "",
        email: user.email,
        date_of_birth: user.date_of_birth ? dayjs(user.date_of_birth) : null,
      });
    }
  }, [user, form]);

  const handleSaveProfile = async (values: { 
    first_name: string;
    last_name: string;
    middle_name?: string;
    phone: string; 
    email: string;
    date_of_birth?: any;
  }) => {
    if (!user) return;
    setSaving(true);
    try {
      const dateOfBirth = values.date_of_birth && dayjs.isDayjs(values.date_of_birth)
        ? values.date_of_birth.format("YYYY-MM-DD")
        : values.date_of_birth;

      const nameParts = [values.last_name, values.first_name, values.middle_name];
      const fullName = nameParts.filter(p => p).join(" ").trim();

      try {
        await apiService.updateUser(parseInt(user.id), {
          first_name: values.first_name,
          last_name: values.last_name,
          middle_name: values.middle_name || undefined,
          email: values.email,
          date_of_birth: dateOfBirth,
        });
      } catch (apiError) {
        console.error("Ошибка обновления через API:", apiError);
      }

      const updatedUser: User = { 
        ...user, 
        name: fullName || user.name,
        first_name: values.first_name,
        last_name: values.last_name,
        middle_name: values.middle_name,
        phone: values.phone,
        email: values.email,
        date_of_birth: dateOfBirth,
      };

      const usersJson = localStorage.getItem("users");
      const users: User[] = usersJson ? JSON.parse(usersJson) : [];
      const updatedUsers = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
      localStorage.setItem("users", JSON.stringify(updatedUsers));

      dispatch(updateUser(updatedUser));
      message.success("Профиль обновлен");
    } catch (e) {
      message.error("Ошибка при сохранении профиля");
    } finally {
      setSaving(false);
    }
  };

  const renderBookingItem = (item: Booking & { model?: any; model_id?: number }) => {
    let car = cars.find((c) => c.id === item.carId);
    
    // ищем по model_id
    if (!car && (item as any).model_id) {
      car = cars.find((c) => (c as any).model_id === (item as any).model_id);
    }
    
    const modelInfo = (item as any).model;
    const carName = car 
      ? `${car.brand} ${car.model}`
      : modelInfo
      ? `${modelInfo.brand?.name || ""} ${modelInfo.model_name || ""}`.trim()
      : `ID авто: ${item.carId || "не указан"}`;
    
    return (
      <List.Item>
        <Card className="w-full">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                {carName}
              </h3>
              <p className="text-gray-600">
                {dayjs(item.startDate).format("DD.MM.YYYY")} – {dayjs(item.endDate).format("DD.MM.YYYY")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Tag color={item.status === "confirmed" ? "green" : item.status === "cancelled" ? "red" : "green"}>
                {item.status}
              </Tag>
              {car && (
                <Link to={`/catalog/${item.carId}`}>
                  <Button type="link">Подробнее об авто</Button>
                </Link>
              )}
            </div>
          </div>
        </Card>
      </List.Item>
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <Card className="max-w-md w-full text-center">
          <p className="text-lg mb-4">Чтобы просмотреть личный кабинет, выполните вход.</p>
          <div className="flex justify-center gap-3">
            <Button type="primary" onClick={() => navigate("/login")}>
              Войти
            </Button>
            <Button onClick={() => navigate("/register")}>Регистрация</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8 text-gray-800">Личный кабинет</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1" title="Профиль">
            <Form layout="vertical" form={form} onFinish={handleSaveProfile}>
              <Form.Item
                label="Фамилия"
                name="last_name"
                rules={[{ required: true, message: "Введите фамилию" }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Имя"
                name="first_name"
                rules={[{ required: true, message: "Введите имя" }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Отчество"
                name="middle_name"
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Телефон"
                name="phone"
                rules={[{ required: true, message: "Введите телефон" }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Введите email" },
                  { type: "email", message: "Введите корректный email" },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Дата рождения"
                name="date_of_birth"
              >
                <DatePicker
                  style={{ width: "100%" }}
                  format="DD.MM.YYYY"
                  placeholder="Выберите дату рождения"
                  disabledDate={(current) => current && current > dayjs().endOf("day")}
                />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={saving} block>
                  Сохранить
                </Button>
              </Form.Item>
            </Form>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card title="Мои бронирования">
              {myBookings.length > 0 ? (
                <List
                  itemLayout="vertical"
                  dataSource={myBookings}
                  renderItem={renderBookingItem}
                />
              ) : (
                <Empty
                  description="Бронирования отсутствуют"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              )}
            </Card>

            <Card title="Мои тест-драйвы">
              {loadingTestDrives ? (
                <div className="text-center py-8">Загрузка...</div>
              ) : testDrives.length > 0 ? (
                <List
                  itemLayout="vertical"
                  dataSource={testDrives}
                  renderItem={(item: any) => {
                    const car = cars.find((c) => (c as any).model_id === item.model_id);
                    return (
                      <List.Item>
                        <Card className="w-full">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-800">
                                {item.model?.model_name 
                                  ? `${item.model?.brand?.name || ""} ${item.model.model_name}`
                                  : car 
                                  ? `${car.brand} ${car.model}`
                                  : `Модель ID: ${item.model_id}`}
                              </h3>
                              <p className="text-gray-600">
                                {dayjs(item.test_drive_date).format("DD.MM.YYYY в HH:mm")}
                              </p>
                            </div>
                            <Tag color="green">Запланирован</Tag>
                          </div>
                        </Card>
                      </List.Item>
                    );
                  }}
                />
              ) : (
                <Empty
                  description="Тест-драйвы отсутствуют"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}



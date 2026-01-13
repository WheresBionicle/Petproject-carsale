import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  message,
  Tabs,
  DatePicker,
  Popconfirm,
  Card,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { apiService } from "../services/api";
import dayjs from "dayjs";
import { RootState } from "../redux-toolkit/store";

const { TabPane } = Tabs;
const { Option } = Select;

interface TableData {
  id: number;
  [key: string]: any;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.main);
  const [activeTab, setActiveTab] = useState("brands");
  const [data, setData] = useState<TableData[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TableData | null>(null);
  const [form] = Form.useForm();


  useEffect(() => {
    if (!isAuthenticated || !user) {
      message.error("Необходима авторизация");
      navigate("/login");
      return;
    }
    
    const userLogin = (user as any).login || "";
    const userEmail = user.email || "";
    const isAdmin = userLogin.toLowerCase() === "admin" || 
                    userEmail.toLowerCase() === "admin@autosalon.com";
    
    if (!isAdmin) {
      message.error("Доступ запрещён. Только администратор может использовать эту панель.");
      navigate("/");
      return;
    }
  }, [isAuthenticated, user, navigate]);

  if (!isAuthenticated || !user) {
    return null;
  }


  const userLogin = (user as any).login || "";
  const userEmail = user.email || "";
  const isAdmin = userLogin.toLowerCase() === "admin" || 
                  userEmail.toLowerCase() === "admin@autosalon.com";

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <Card className="max-w-md w-full text-center">
          <h2 className="text-2xl font-bold mb-4 text-red-600">Доступ запрещён</h2>
          <p className="text-lg mb-4">Только администратор может использовать эту панель.</p>
          <Button type="primary" onClick={() => navigate("/")}>
            Вернуться на главную
          </Button>
        </Card>
      </div>
    );
  }

  const [brands, setBrands] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [trims, setTrims] = useState<any[]>([]);
  const [statuses, setStatuses] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [cars, setCars] = useState<any[]>([]);

  useEffect(() => {
    loadData();
    loadReferenceData();
  }, [activeTab]);

  useEffect(() => {
    loadReferenceData();
  }, []);

  const loadReferenceData = async () => {
    try {
      const [brandsData, trimsData, statusesData, usersData, carsData] = await Promise.all([
        apiService.getBrands(),
        apiService.getTrims(),
        apiService.getStatuses(),
        apiService.getUsers(),
        apiService.getCars(),
      ]);
      setBrands(brandsData || []);
      setTrims(trimsData || []);
      setStatuses(statusesData || []);
      setUsers(usersData || []);
      setCars(carsData || []);
    } catch (error) {
      console.error("Ошибка загрузки справочных данных:", error);
      message.error("Ошибка загрузки справочников");
    }
  };
    

  const loadData = async () => {
    setLoading(true);
    try {
      let result: any[] = [];
      switch (activeTab) {
        case "brands":
          result = await apiService.getBrands();
          break;
        case "models":
          result = await apiService.getModels();
          break;
        case "cars":
          result = await apiService.getCars();
          break;
        case "status":
          result = await apiService.getStatuses();
          break;
        case "users":
          result = await apiService.getUsers();
          break;
        case "reservations":
          result = await apiService.getReservations();
          break;
        case "test-drives":
          result = await apiService.getTestDrives();
          break;
        case "journal":
          result = await apiService.getJournalEntries();
          break;
      }
      setData(result);
    } catch (error: any) {
      message.error(`Ошибка загрузки данных: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    setEditingRecord(null);
    form.resetFields();
    
    if (activeTab === "cars" || activeTab === "reservations" || activeTab === "test-drives") {
      if (models.length === 0) {
        try {
          const modelsData = await apiService.getModels();
          setModels(modelsData || []);
        } catch (error) {
          console.error("Ошибка загрузки моделей:", error);
        }
      }
    }
    
    if (activeTab === "cars" && trims.length === 0) {
      try {
        const trimsData = await apiService.getTrims();
        setTrims(trimsData || []);
      } catch (error) {
        console.error("Ошибка загрузки комплектаций:", error);
      }
    }
    
    setModalVisible(true);
  };

  const handleEdit = (record: TableData) => {
    setEditingRecord(record);
    const formValues: any = { ...record };
    
    if (formValues.date_of_birth) {
      try {
        formValues.date_of_birth = dayjs(formValues.date_of_birth);
      } catch {
        formValues.date_of_birth = null;
      }
    }
    if (formValues.test_drive_date) {
      try {
        formValues.test_drive_date = dayjs(formValues.test_drive_date);
      } catch {
        formValues.test_drive_date = null;
      }
    }
    
    if (activeTab === "journal") {
      if (formValues.start_date) {
        try {
          formValues.start_date = dayjs(formValues.start_date);
        } catch {
          formValues.start_date = null;
        }
      }
      if (formValues.end_date) {
        try {
          formValues.end_date = dayjs(formValues.end_date);
        } catch {
          formValues.end_date = null;
        }
      }
    }
    
    if (formValues.brand) delete formValues.brand;
    if (formValues.model) delete formValues.model;
    if (formValues.trim) delete formValues.trim;
    if (formValues.status) delete formValues.status;
    if (formValues.user) delete formValues.user;
    if (formValues.car) delete formValues.car;
    if (formValues.reservation) delete formValues.reservation;
    
    form.setFieldsValue(formValues);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      switch (activeTab) {
        case "brands":
          await apiService.deleteBrand(id);
          break;
        case "models":
          await apiService.deleteModel(id);
          break;
        case "cars":
          await apiService.deleteCar(id);
          break;
        case "status":
          await apiService.deleteStatus(id);
          break;
        case "users":
          await apiService.deleteUser(id);
          break;
        case "reservations":
          await apiService.deleteReservation(id);
          break;
        case "test-drives":
          await apiService.deleteTestDrive(id);
          break;
        case "journal":
          await apiService.deleteJournalEntry(id);
          break;
      }
      message.success("Запись удалена");
      loadData();
    } catch (error: any) {
      message.error(`Ошибка удаления: ${error.message}`);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (values.date_of_birth && dayjs.isDayjs(values.date_of_birth)) {
        values.date_of_birth = values.date_of_birth.format("YYYY-MM-DD");
      }
      if (values.test_drive_date && dayjs.isDayjs(values.test_drive_date)) {
        values.test_drive_date = values.test_drive_date.format("YYYY-MM-DDTHH:mm:ss");
      }
      
      if (activeTab === "journal") {
        if (values.start_date && dayjs.isDayjs(values.start_date)) {
          values.start_date = values.start_date.format("YYYY-MM-DD");
        }
        if (values.end_date && dayjs.isDayjs(values.end_date)) {
          values.end_date = values.end_date.format("YYYY-MM-DD");
        }
        if (!editingRecord) {
          delete values.reservation_id;
        }
      }
      
      if (editingRecord) {
        Object.keys(values).forEach(key => {
          if (values[key] === undefined || values[key] === null || values[key] === '') {
            delete values[key];
          }
        });
      }

      if (editingRecord) {
        switch (activeTab) {
          case "brands":
            await apiService.updateBrand(editingRecord.id, values);
            break;
          case "models":
            await apiService.updateModel(editingRecord.id, values);
            break;
          case "cars":
            await apiService.updateCar(editingRecord.id, values);
            break;
          case "status":
            await apiService.updateStatus(editingRecord.id, values);
            break;
          case "users":
            await apiService.updateUser(editingRecord.id, values);
            break;
          case "reservations":
            await apiService.updateReservation(editingRecord.id, values);
            break;
          case "test-drives":
            await apiService.updateTestDrive(editingRecord.id, values);
            break;
          case "journal":
            await apiService.updateJournalEntry(editingRecord.id, values);
            break;
        }
        message.success("Запись обновлена");
      } else {
        switch (activeTab) {
          case "brands":
            await apiService.createBrand(values);
            break;
          case "models":
            await apiService.createModel(values);
            break;
          case "cars":
            await apiService.createCar(values);
            break;
          case "status":
            await apiService.createStatus(values);
            break;
          case "users":
            await apiService.createUser(values);
            break;
          case "reservations":
            await apiService.createReservation(values);
            break;
          case "test-drives":
            await apiService.createTestDrive(values);
            break;
          case "journal":
            console.log("Creating journal entry with values:", values);
            await apiService.createJournalEntry(values);
            break;
        }
        message.success("Запись создана");
      }
      setModalVisible(false);
      loadData();
    } catch (error: any) {
      console.error("Error saving:", error);
      const errorMessage = error.message || "Неизвестная ошибка";
      message.error(`Ошибка сохранения: ${errorMessage}`);
    }
  };

  const getColumns = () => {
    switch (activeTab) {
      case "brands":
        return [
          { title: "ID", dataIndex: "id", key: "id" },
          { title: "Название", dataIndex: "name", key: "name" },
          { title: "Описание", dataIndex: "description", key: "description" },
          {
            title: "Действия",
            key: "actions",
            render: (_: any, record: TableData) => (
              <Space>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  size="small"
                />
                <Popconfirm
                  title="Удалить запись?"
                  onConfirm={() => handleDelete(record.id)}
                >
                  <Button
                    icon={<DeleteOutlined />}
                    danger
                    size="small"
                  />
                </Popconfirm>
              </Space>
            ),
          },
        ];
      case "models":
        return [
          { title: "ID", dataIndex: "id", key: "id" },
          { title: "Бренд", dataIndex: ["brand", "name"], key: "brand" },
          { title: "Модель", dataIndex: "model_name", key: "model_name" },
          { title: "Год", dataIndex: "car_year", key: "car_year" },
          {
            title: "Действия",
            key: "actions",
            render: (_: any, record: TableData) => (
              <Space>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  size="small"
                />
                <Popconfirm
                  title="Удалить запись?"
                  onConfirm={() => handleDelete(record.id)}
                >
                  <Button
                    icon={<DeleteOutlined />}
                    danger
                    size="small"
                  />
                </Popconfirm>
              </Space>
            ),
          },
        ];
      case "cars":
        return [
          { title: "ID", dataIndex: "id", key: "id" },
          { title: "Модель", dataIndex: ["model", "model_name"], key: "model" },
          { title: "Комплектация", dataIndex: ["trim", "trim_type"], key: "trim" },
          {
            title: "Цена",
            dataIndex: "price",
            key: "price",
            render: (price: number) => price?.toLocaleString() + " ₽",
          },
          {
            title: "Действия",
            key: "actions",
            render: (_: any, record: TableData) => (
              <Space>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  size="small"
                />
                <Popconfirm
                  title="Удалить запись?"
                  onConfirm={() => handleDelete(record.id)}
                >
                  <Button
                    icon={<DeleteOutlined />}
                    danger
                    size="small"
                  />
                </Popconfirm>
              </Space>
            ),
          },
        ];
      case "status":
        return [
          { title: "ID", dataIndex: "id", key: "id" },
          { title: "Название статуса", dataIndex: "status_name", key: "status_name" },
          {
            title: "Действия",
            key: "actions",
            render: (_: any, record: TableData) => (
              <Space>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  size="small"
                />
                <Popconfirm
                  title="Удалить запись?"
                  onConfirm={() => handleDelete(record.id)}
                >
                  <Button
                    icon={<DeleteOutlined />}
                    danger
                    size="small"
                  />
                </Popconfirm>
              </Space>
            ),
          },
        ];
      case "users":
        return [
          { title: "ID", dataIndex: "id", key: "id" },
          { title: "Имя", dataIndex: "full_name", key: "full_name" },
          { title: "Email", dataIndex: "email", key: "email" },
          { title: "Логин", dataIndex: "login", key: "login" },
          { title: "Дата рождения", dataIndex: "date_of_birth", key: "date_of_birth" },
          {
            title: "Действия",
            key: "actions",
            render: (_: any, record: TableData) => (
              <Space>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  size="small"
                />
                <Popconfirm
                  title="Удалить запись?"
                  onConfirm={() => handleDelete(record.id)}
                >
                  <Button
                    icon={<DeleteOutlined />}
                    danger
                    size="small"
                  />
                </Popconfirm>
              </Space>
            ),
          },
        ];
      case "reservations":
        return [
          { title: "ID", dataIndex: "id", key: "id" },
          { title: "Пользователь", dataIndex: ["user", "full_name"], key: "user" },
          { title: "Модель", dataIndex: ["model", "model_name"], key: "model" },
          { title: "Статус", dataIndex: ["status", "status_name"], key: "status" },
          { title: "Начало", dataIndex: "start_date", key: "start_date" },
          { title: "Конец", dataIndex: "end_date", key: "end_date" },
          {
            title: "Действия",
            key: "actions",
            render: (_: any, record: TableData) => (
              <Space>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  size="small"
                />
                <Popconfirm
                  title="Удалить запись?"
                  onConfirm={() => handleDelete(record.id)}
                >
                  <Button
                    icon={<DeleteOutlined />}
                    danger
                    size="small"
                  />
                </Popconfirm>
              </Space>
            ),
          },
        ];
      case "test-drives":
        return [
          { title: "ID", dataIndex: "id", key: "id" },
          { title: "Пользователь", dataIndex: ["user", "full_name"], key: "user" },
          { title: "Модель", dataIndex: ["model", "model_name"], key: "model" },
          {
            title: "Дата",
            dataIndex: "test_drive_date",
            key: "test_drive_date",
            render: (date: string) => date ? dayjs(date).format("DD.MM.YYYY HH:mm") : "-",
          },
          {
            title: "Действия",
            key: "actions",
            render: (_: any, record: TableData) => (
              <Space>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  size="small"
                />
                <Popconfirm
                  title="Удалить запись?"
                  onConfirm={() => handleDelete(record.id)}
                >
                  <Button
                    icon={<DeleteOutlined />}
                    danger
                    size="small"
                  />
                </Popconfirm>
              </Space>
            ),
          },
        ];
      case "journal":
        return [
          { title: "ID", dataIndex: "id", key: "id" },
          { 
            title: "Автомобиль", 
            key: "car",
            render: (_: any, record: TableData) => {
              const car = record.car;
              if (car && car.model) {
                return `${car.model.brand?.name || ""} ${car.model.model_name || ""}`.trim() || `ID: ${record.car_id}`;
              }
              return `ID: ${record.car_id}`;
            }
          },
          { 
            title: "Период доступности", 
            key: "period",
            render: (_: any, record: TableData) => {
              if (record.start_date && record.end_date) {
                return `${dayjs(record.start_date).format("DD.MM.YYYY")} - ${dayjs(record.end_date).format("DD.MM.YYYY")}`;
              }
              return "-";
            }
          },
          {
            title: "Действия",
            key: "actions",
            render: (_: any, record: TableData) => (
              <Space>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  size="small"
                />
                <Popconfirm
                  title="Удалить запись?"
                  onConfirm={() => handleDelete(record.id)}
                >
                  <Button
                    icon={<DeleteOutlined />}
                    danger
                    size="small"
                  />
                </Popconfirm>
              </Space>
            ),
          },
        ];
      default:
        return [];
    }
  };

  const getFormFields = () => {
    switch (activeTab) {
      case "brands":
        return (
          <>
            <Form.Item
              name="name"
              label="Название"
              rules={[{ required: true, message: "Введите название" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="description" label="Описание">
              <Input />
            </Form.Item>
          </>
        );
      case "models":
        return (
          <>
            <Form.Item
              name="brand_id"
              label="Бренд"
              rules={[{ required: true, message: "Выберите бренд" }]}
            >
              <Select>
                {brands.map((brand) => (
                  <Option key={brand.id} value={brand.id}>
                    {brand.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="model_name"
              label="Название модели"
              rules={[{ required: true, message: "Введите название модели" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="car_year" label="Год">
              <Input />
            </Form.Item>
          </>
        );

      case "cars":
        return (
          <>
            <Form.Item
              name="model_id"
              label="Модель"
              rules={[{ required: true, message: "Выберите модель" }]}
            >
              <Select>
                {models.map((model) => (
                  <Option key={model.id} value={model.id}>
                    {model.brand?.name} {model.model_name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="trim_id"
              label="Комплектация"
              rules={[{ required: true, message: "Выберите комплектацию" }]}
            >
              <Select 
                placeholder="Выберите комплектацию"
                notFoundContent={trims.length === 0 ? "Загрузка..." : "Нет данных"}
                showSearch
                filterOption={(input, option) =>
                  (option?.children as string)?.toLowerCase().includes(input.toLowerCase())
                }
              >
                {trims && trims.length > 0 ? (
                  trims.map((trim) => (
                    <Option key={trim.id} value={trim.id}>
                      {trim.trim_type || trim.trimType || "Не указано"}
                    </Option>
                  ))
                ) : (
                  <Option disabled value="">
                    Нет доступных комплектаций
                  </Option>
                )}
              </Select>
            </Form.Item>
            <Form.Item
              name="price"
              label="Цена"
              rules={[{ required: true, message: "Введите цену" }]}
            >
              <InputNumber min={0} style={{ width: "100%" }} />
            </Form.Item>
          </>
        );
      case "status":
        return (
          <>
            <Form.Item
              name="status_name"
              label="Название статуса"
              rules={[{ required: true, message: "Введите название статуса" }]}
            >
              <Input />
            </Form.Item>
          </>
        );
      case "users":
        return (
          <>
            <Form.Item name="full_name" label="Полное имя">
              <Input />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: "Введите email" },
                { type: "email", message: "Некорректный email" },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="login"
              label="Логин"
              rules={[{ required: true, message: "Введите логин" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="password"
              label="Пароль"
              rules={editingRecord ? [] : [{ required: true, message: "Введите пароль" }]}
            >
              <Input.Password />
            </Form.Item>
            <Form.Item name="date_of_birth" label="Дата рождения">
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
          </>
        );
      case "reservations":
        return (
          <>
            <Form.Item
              name="user_id"
              label="Пользователь"
              rules={[{ required: true, message: "Выберите пользователя" }]}
            >
              <Select>
                {users.map((user) => (
                  <Option key={user.id} value={user.id}>
                    {user.full_name || user.login}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="model_id"
              label="Модель"
              rules={[{ required: true, message: "Выберите модель" }]}
            >
              <Select>
                {models.map((model) => (
                  <Option key={model.id} value={model.id}>
                    {model.brand?.name} {model.model_name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="status_id"
              label="Статус"
              rules={[{ required: true, message: "Выберите статус" }]}
            >
              <Select>
                {statuses.map((status) => (
                  <Option key={status.id} value={status.id}>
                    {status.status_name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="start_date" label="Дата начала">
              <Input placeholder="YYYY-MM-DD" />
            </Form.Item>
            <Form.Item name="end_date" label="Дата окончания">
              <Input placeholder="YYYY-MM-DD" />
            </Form.Item>
          </>
        );
      case "test-drives":
        return (
          <>
            <Form.Item
              name="user_id"
              label="Пользователь"
              rules={[{ required: true, message: "Выберите пользователя" }]}
            >
              <Select>
                {users.map((user) => (
                  <Option key={user.id} value={user.id}>
                    {user.full_name || user.login}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="model_id"
              label="Модель"
              rules={[{ required: true, message: "Выберите модель" }]}
            >
              <Select>
                {models.map((model) => (
                  <Option key={model.id} value={model.id}>
                    {model.brand?.name} {model.model_name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="test_drive_date"
              label="Дата тест-драйва"
              rules={[{ required: true, message: "Выберите дату" }]}
            >
              <DatePicker showTime style={{ width: "100%" }} />
            </Form.Item>
          </>
        );
      case "journal":
        return (
          <>
            <Form.Item
              name="car_id"
              label="Автомобиль"
              rules={[{ required: true, message: "Выберите автомобиль" }]}
            >
              <Select>
                {cars.map((car: any) => (
                  <Option key={car.id} value={car.id}>
                    {car.model?.brand?.name} {car.model?.model_name} (ID: {car.id})
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="start_date"
              label="Начало периода"
              rules={[{ required: true, message: "Выберите дату начала" }]}
            >
              <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
            </Form.Item>
            <Form.Item
              name="end_date"
              label="Конец периода"
              rules={[{ required: true, message: "Выберите дату окончания" }]}
            >
              <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
            </Form.Item>
          </>
        );
      default:
        return null;
    }
  };

  useEffect(() => {
    const loadModels = async () => {
      if (activeTab === "cars" || activeTab === "reservations" || activeTab === "test-drives" || activeTab === "journal") {
        try {
          const modelsData = await apiService.getModels();
          setModels(modelsData);
        } catch (error) {
          console.error("Ошибка загрузки моделей:", error);
        }
      }
    };
    loadModels();
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800">Админ панель</h1>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="large"
          >
            Добавить
          </Button>
        </div>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Бренды" key="brands" />
          <TabPane tab="Модели" key="models" />
          <TabPane tab="Автомобили" key="cars" />
          <TabPane tab="Статусы" key="status" />
          <TabPane tab="Пользователи" key="users" />
          <TabPane tab="Бронирования" key="reservations" />
          <TabPane tab="Журнал бронирований" key="journal" />
          <TabPane tab="Тест-драйвы" key="test-drives" />
        </Tabs>

        <Table
          dataSource={data}
          columns={getColumns()}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />

        <Modal
          title={editingRecord ? "Редактировать" : "Добавить"}
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          footer={null}
          width={600}
        >
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            {getFormFields()}
            <Form.Item>
              <Space>
                <Button type="primary" htmlType="submit">
                  {editingRecord ? "Обновить" : "Создать"}
                </Button>
                <Button onClick={() => setModalVisible(false)}>Отмена</Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  );
}

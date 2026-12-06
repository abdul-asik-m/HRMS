import StatCard from "../../components/StatCard";
import Table from "../../components/Table";
import StatusBadge from "../../components/StatusBadge";
import MainLayout from "../../components/Layout/layout";
import PageHeader from "../../components/PageHeader";
import { useState, useEffect } from "react";
import useFetch from "../../hooks/useFetch";
import payrollServices from "../../services/payrollServices";
import Filters from "../../components/Filter/Filter";
import departmentServices from "../../services/departmentServices";
import SalaryConfigurationDrawer from "../../components/Payroll/SalaryConfigurationDrawer";
import payrollRunServices from "../../services/payrollRunServices";
import PayslipTemplate from "../../components/Payroll/PayslipTemplate";
import { pdf } from "@react-pdf/renderer";
import PayslipPDF from "../../components/Payroll/PayslipPDF";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { generatePayslipPDF } from "../../utils/exportPayslipPdf";
import {
  Wallet,
  Play,
  TrendingUp,
  WalletCards,
  TrendingDown,
  CalendarClock,
  Eye,
  Download,
  Plus,
} from "lucide-react";

export default function Payroll() {
  const [filters, setFilters] = useState({
    search: "",
    department: "",
    status: "",
    fromMonth: "",
    toMonth: "",
  });

  const [showPayslip, setShowPayslip] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState(null);

  const [loading, setLoading] = useState(false);

  const handleRunPayroll = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const today = new Date();

      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");

      const payrollMonth = `${year}-${month}-01`;

      await payrollRunServices.generatePayroll({
        payroll_month: payrollMonth,
      });

      alert("Payroll generated successfully.");

      window.location.reload();
    } catch (error) {
      console.log(error);

      alert(error?.response?.data?.message || "Failed to generate payroll.");
    } finally {
      setLoading(false);
    }
  };

  const [openConfiguration, setOpenConfiguration] = useState(false);

  const { data: departments = [] } = useFetch(departmentServices);
  const departmentOptions = departments.map(
    (department) => department.department_name,
  );

  const [payroll, setPayroll] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadPayroll = async () => {
      try {
        const data = await payrollServices.getAll();

        if (!cancelled) {
          setPayroll(data);
        }
      } catch (error) {
        console.error("Failed to fetch payroll:", error);
      }
    };

    loadPayroll();

    return () => {
      cancelled = true;
    };
  }, []);

  const payrollData = payroll.map((item) => ({
    id: item.id,
    employee: item.employees.first_name,
    department: item.employees?.departments?.department_name || "-",
    grossSalary: Number(item.gross_salary).toLocaleString(),
    deductions: Number(item.deductions).toLocaleString(),
    netSalary: Number(item.net_salary).toLocaleString(),
    status: item.status,

    payroll: item, // important
  }));

  const filteredPayroll = payrollData.filter((item) => {
    const search = filters.search.toLowerCase();
    const matchesSearch = item.employee.toLowerCase().includes(search);

    const matchesDepartment =
      !filters.department || item.department === filters.department;

    const matchesStatus = !filters.status || item.status === filters.status;

    // Compare YYYY-MM strings so month filtering avoids timezone conversion.
    const payrollMonth = item.payroll.payroll_month?.slice(0, 7);
    const matchesFromMonth =
      !filters.fromMonth || payrollMonth >= filters.fromMonth;
    const matchesToMonth = !filters.toMonth || payrollMonth <= filters.toMonth;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesStatus &&
      matchesFromMonth &&
      matchesToMonth
    );
  });

  const totalGross = payroll.reduce(
    (sum, item) => sum + Number(item.gross_salary),
    0,
  );

  const totalNet = payroll.reduce(
    (sum, item) => sum + Number(item.net_salary),
    0,
  );

  const totalDeduction = payroll.reduce(
    (sum, item) => sum + Number(item.deductions),
    0,
  );

  const nextPayroll = payroll.length > 0 ? payroll[0].payroll_month : "-";

  const handleExportPayroll = async () => {
    const zip = new JSZip();

    for (const item of filteredPayroll) {
      const payroll = item.payroll;

      const pdfBlob = await generatePayslipPDF(payroll);

      zip.file(`${payroll.employees.first_name}.pdf`, pdfBlob);
    }

    const content = await zip.generateAsync({
      type: "blob",
    });

    saveAs(content, "Payroll.zip");
  };

  const columns = [
    {
      key: "employee",
      label: "Employee",
    },
    {
      key: "department",
      label: "Department",
    },
    {
      key: "grossSalary",
      label: "Gross Salary",
    },
    {
      key: "deductions",
      label: "Deductions",
      render: (value) => <span className="text-red-500">{value}</span>,
    },
    {
      key: "netSalary",
      label: "Net Salary",
      render: (value) => <span className="font-semibold">{value}</span>,
    },
    {
      key: "status",
      label: "Status",
      render: (value) => <StatusBadge status={value} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, row) => (
        <div className="flex items-center gap-4">
          <Eye
            size={18}
            className="cursor-pointer hover:text-blue-500"
            onClick={() => {
              setSelectedPayroll(row.payroll);
              setShowPayslip(true);
            }}
          />

          <Download
            size={18}
            className="cursor-pointer hover:text-green-500"
            onClick={() => handleExportPayslip(row.payroll)}
          />
        </div>
      ),
    },
  ];

  const handleExportPayslip = async (payroll) => {
    const blob = await pdf(<PayslipPDF payroll={payroll} />).toBlob();

    saveAs(blob, `${payroll.employees.first_name}.pdf`);
  };

  return (
    <MainLayout title="Payroll" icon={Wallet}>
      <div className="space-y-6">
        <PageHeader
          title="Payroll"
          description="Process salaries and generate payslips for January 2025."
          actions={[
            {
              label: "Export",
              icon: Download,
              variant: "secondary",
              onClick: handleExportPayroll,
            },
            {
              label: loading ? "Running Payroll..." : "Run Payroll",
              icon: Play,
              onClick: handleRunPayroll,
            },
            {
              label: "Add Salary Configuration",
              icon: Plus,
              onClick: () => setOpenConfiguration(true),
            },
          ]}
        />

        <div className="grid grid-cols-4 gap-6 my-6">
          <StatCard
            title="Gross Salary"
            value={`₹${totalGross.toLocaleString()}`}
            icon={TrendingUp}
            iconBg="bg-green-100"
            iconColor="text-green-600"
          />

          <StatCard
            title="Net Salary"
            value={`₹${totalNet.toLocaleString()}`}
            icon={WalletCards}
            iconBg="bg-yellow-100"
            iconColor="text-yellow-700"
          />

          <StatCard
            title="Deductions"
            value={`₹${totalDeduction.toLocaleString()}`}
            icon={TrendingDown}
            iconBg="bg-red-100"
            iconColor="text-red-600"
          />

          <StatCard
            title="Next Payroll"
            value={nextPayroll}
            icon={CalendarClock}
            iconBg="bg-blue-100"
            iconColor="text-blue-600"
          />
        </div>
        <div className="bg-white rounded-xl border border-gray-300">
          <Filters
            filters={filters}
            setFilters={setFilters}
            searchPlaceholder="Search employee..."
            selects={[
              {
                key: "department",
                placeholder: "All Departments",
                options: departmentOptions,
              },
              {
                key: "status",
                placeholder: "All Statuses",
                options: ["Paid", "Pending"],
              },
            ]}
            showMonthRange
          />
          <Table columns={columns} data={filteredPayroll} />
        </div>
      </div>
      <SalaryConfigurationDrawer
        open={openConfiguration}
        onClose={() => setOpenConfiguration(false)}
      />

      {showPayslip && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          <div className="bg-white rounded-xl w-[50vw] h-[90vh] p-4 flex flex-col">
            <button
              onClick={() => setShowPayslip(false)}
              className="mb-4 bg-red-500 text-white px-4 py-2 rounded self-end"
            >
              Close
            </button>

            <div className="flex-1 overflow-auto">
              <div className="flex justify-center">
                <div className="origin-top scale-90" style={{ zoom: 0.55 }}>
                  <PayslipTemplate payroll={selectedPayroll} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

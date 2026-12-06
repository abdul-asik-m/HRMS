import supabase from "../config/supabase.js";


// Get notifications visible to the authenticated user
const getVisibleNotifications = async (role, employeeId) => {
  if (!employeeId) {
    throw new Error("Authenticated user has no employee ID");
  }

  let query = supabase
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false });

  if (role === "Employee") {
    const { data: employee, error: employeeError } = await supabase
      .from("employees")
      .select("department_id")
      .eq("id", employeeId)
      .single();

    if (employeeError) throw employeeError;

    const departmentId = employee.department_id;

    const conditions = [
      // Notification intended for this specific employee
      `employee_id.eq.${employeeId}`,

      // Notification intended for all employees
      "and(employee_id.is.null,department.is.null,role.is.null)",
    ];

    if (departmentId) {
      // Department notification intended for all employees
      // in this department, not a specific employee
      conditions.push(
        `and(employee_id.is.null,department.cs.{${departmentId}},role.is.null)`
      );
    }

    query = query.or(conditions.join(","));
  } else if (role === "HR" || role === "Admin") {
    query = query.eq("role", role);
  } else {
    throw new Error("Unauthorized role");
  }

  const { data, error } = await query;

  if (error) throw error;

  return data || [];
};

// 1. Get notifications with individual read status
export const getNotifications = async (req, res) => {
  try {
    const { role, employee_id: employeeId } = req.user;

    const notifications = await getVisibleNotifications(role, employeeId);

    if (notifications.length === 0) {
      return res.status(200).json([]);
    }

    const notificationIds = notifications.map(
      (notification) => notification.id,
    );

    const { data: readReceipts, error } = await supabase
      .from("notification_reads")
      .select("notification_id")
      .eq("employee_id", employeeId)
      .in("notification_id", notificationIds);

    if (error) throw error;

    const readNotificationIds = new Set(
      (readReceipts || []).map((receipt) => receipt.notification_id),
    );

    const result = notifications.map((notification) => ({
      ...notification,
      is_read: readNotificationIds.has(notification.id),
    }));

    return res.status(200).json(result);
  } catch (err) {
    console.error("Get notifications error:", err);

    return res.status(500).json({
      message: "Failed to fetch notifications",
    });
  }
};

// 2. Mark one notification as read
export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, employee_id: employeeId } = req.user;

    if (!employeeId) {
      return res.status(403).json({
        message: "Employee access denied",
      });
    }

    // Verify that this notification is visible to this user
    const notifications = await getVisibleNotifications(role, employeeId);

    const authorizedNotification = notifications.find(
      (notification) => notification.id === id,
    );

    if (!authorizedNotification) {
      return res.status(404).json({
        message: "Notification not found or access denied",
      });
    }

    // Create an individual read receipt
    const { data, error } = await supabase
      .from("notification_reads")
      .upsert(
        {
          notification_id: id,
          employee_id: employeeId,
        },
        {
          onConflict: "notification_id,employee_id",
        },
      )
      .select()
      .single();

    if (error) throw error;

    return res.status(200).json({
      message: "Notification marked as read",
      data,
    });
  } catch (err) {
    console.error("Mark notification as read error:", err);

    return res.status(500).json({
      message: "Failed to mark notification as read",
    });
  }
};

// 3. Mark all visible notifications as read
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const { role, employee_id: employeeId } = req.user;

    if (!employeeId) {
      return res.status(403).json({
        message: "Employee access denied",
      });
    }

    // Fetch only notifications visible to this user
    const notifications = await getVisibleNotifications(role, employeeId);

    if (notifications.length === 0) {
      return res.status(200).json({
        message: "No notifications to mark as read",
      });
    }

    // Create individual read receipts
    const readReceipts = notifications.map((notification) => ({
      notification_id: notification.id,
      employee_id: employeeId,
    }));

    const { error } = await supabase
      .from("notification_reads")
      .upsert(readReceipts, {
        onConflict: "notification_id,employee_id",
      });

    if (error) throw error;

    return res.status(200).json({
      message: "All notifications marked as read",
    });
  } catch (err) {
    console.error("Mark all notifications as read error:", err);

    return res.status(500).json({
      message: "Failed to mark all notifications as read",
    });
  }
};

  import supabase from "../config/supabase.js";
  import { createNotification } from "../services/notificationService.js";


  export const getAnnouncements = async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("announcements")
        .select(
          `
          *,
          employees (
            employee_code,
            first_name
          )
        `,
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      res.status(200).json(data);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };

  export const createAnnouncement = async (req, res) => {
    try {
      const { title, description, department, status } = req.body;

      // Supabase insert...
      const { data, error } = await supabase
        .from("announcements")
        .insert({
          title,
          description,
          posted_by: req.user.employee_code,
          department,
          status,
        })
        .select(
          `
          *,
          employees (
            employee_code,
            first_name
          )
        `,
        )
        .single();


      if (error) throw error;

      await createNotification({
        title: title,
        message: description,
        type: "announcement",
        employee_id: null,
        department: department,
        role: null,
        reference_id: id,
      });

      res.status(201).json(data);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
    
  };

  export const updateAnnouncement = async (req, res) => {
    try {
      const { id } = req.params;
      const { title, description, department, status } = req.body;

      // Supabase update...
      const { data, error } = await supabase
        .from("announcements")
        .update({
          title,
          description,
          department,
          status,
          updated_at: new Date(),
        })
        .eq("id", id)
        .select(
          `
          *,
          employees (
            employee_code,
            first_name
          )
        `,
        )
        .single();

      if (error) throw error;

      res.json(data);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };

  export const deleteAnnouncement = async (req, res) => {
    try {
      const { id } = req.params;

      const { error } = await supabase
        .from("announcements")
        .delete()
        .eq("id", id);

      if (error) throw error;

      res.json({
        message: "Announcement deleted successfully",
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };

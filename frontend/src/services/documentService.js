import api from "./api";

const documentService = {
  upload: async (formData) => {
    const res = await api.post("/documents/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  getAll: async () => {
    const res = await api.get("/documents");
    return res.data;
  },

  download: async (id, filename) => {
    const res = await api.get(`/documents/${id}/download`, {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  verify: async (id) => {
    const res = await api.get(`/documents/${id}/verify`);
    return res.data;
  },

  delete: async (id) => {
    const res = await api.delete(`/documents/${id}`);
    return res.data;
  },
};

export default documentService;

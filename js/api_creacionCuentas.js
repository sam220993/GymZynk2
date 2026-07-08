async function createUser() {
    const data = getFormData();
    if (!data.nombre || !data.email || !data.telefono) {
      setOutput({ error: "Completa nombre, email y teléfono." });
      showToast("Faltan datos.");
      return;
    }
}

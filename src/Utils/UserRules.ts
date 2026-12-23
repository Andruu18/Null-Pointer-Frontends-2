
const NAME = /^[\p{L}\p{M}.'’ -]+$/u;

const nameRules = (label: string) => ({
  required: `El ${label} es obligatorio`,
  validate: (value: string) => {
    const text = value.trim();
    if (!text) return `El ${label} es obligatorio`;
    if (text.length < 2 || text.length > 50) return `El ${label} debe tener entre 2 y 50 letras`;
    return NAME.test(text) || `El ${label} solo puede tener letras`;
  },
});

export const USER_RULES = {
  name: nameRules("nombre"),
  lastname: nameRules("apellido"),
  email: {
    required: "El correo es obligatorio",
    pattern: {
      value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]{2,}\s*$/,
      message: "El correo no es válido. Ejemplo: nombre@correo.com",
    },
  },
  phone: {
    required: "El teléfono es obligatorio",
    validate: (value: string) => {
      if (!/^[0-9+\-\s()]+$/.test(value)) return "El teléfono solo puede tener números";
      const digits = value.replace(/\D/g, "").length;
      return (digits >= 8 && digits <= 15) || "El teléfono debe tener entre 8 y 15 números";
    },
  },
};


export const PASSWORD_CHECKS = [
  { label: "8 caracteres o más", test: (value: string) => value.length >= 8 },
  { label: "Al menos una letra", test: (value: string) => /\p{L}/u.test(value) },
  { label: "Al menos un número", test: (value: string) => /\d/.test(value) },
];

export const newPasswordRules = {
  required: "La contraseña es obligatoria",
  validate: (value: string) => {
    if (!PASSWORD_CHECKS.every((check) => check.test(value))) {
      return "A la contraseña le falta algo de la lista";
    }
    return new TextEncoder().encode(value).length <= 72 || "La contraseña es demasiado larga";
  },
};
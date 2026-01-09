/**
 * @param {HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement} input
 */
export function errorMessage(input) {
    const validity = input.validity;

    if (validity.valueMissing && input.dataset.errorRequired) {
        return input.dataset.errorRequired;
    }
    if (
        validity.typeMismatch && input.dataset.errorEmail &&
        input.type === "email"
    ) {
        return input.dataset.errorEmail;
    }
    if (
        validity.typeMismatch && input.dataset.errorUrl && input.type === "url"
    ) {
        return input.dataset.errorUrl;
    }
    if (validity.patternMismatch && input.dataset.errorPattern) {
        return input.dataset.errorPattern;
    }
    if (validity.tooShort && input.dataset.errorMinlength) {
        return input.dataset.errorMinlength;
    }
    if (validity.tooLong && input.dataset.errorMaxlength) {
        return input.dataset.errorMaxlength;
    }
    if (validity.rangeUnderflow && input.dataset.errorMin) {
        return input.dataset.errorMin;
    }
    if (validity.rangeOverflow && input.dataset.errorMax) {
        return input.dataset.errorMax;
    }

    if (validity.valueMissing) return "Este campo es obligatorio";
    if (validity.typeMismatch) {
        if (input.type === "email") return "Ingresa un correo válido";
        if (input.type === "url") return "Ingresa una URL válida";
    }
    if (validity.patternMismatch) return "El formato no es válido";
    if (validity.tooShort) return `Mínimo ${input.minLength} caracteres`;
    if (validity.tooLong) return `Máximo ${input.maxLength} caracteres`;
    if (validity.rangeUnderflow) return `Valor mínimo: ${input.min}`;
    if (validity.rangeOverflow) return `Valor máximo: ${input.max}`;

    return "Valor inválido";
}

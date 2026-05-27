import { useCallback, useState } from 'react';

type FieldErrors<T> = Partial<Record<keyof T, string>>;

export function useForm<T extends Record<string, string>>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<FieldErrors<T>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((name: keyof T, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setFormError(null);
  }, []);

  const setFieldError = useCallback((name: keyof T, message: string) => {
    setErrors((prev) => ({ ...prev, [name]: message }));
  }, []);

  const handleSubmit = useCallback(
    (onValid: (vals: T) => Promise<void>) => async () => {
      setFormError(null);
      setIsSubmitting(true);
      try {
        await onValid(values);
      } catch (err) {
        if (err instanceof Error && err.message) {
          setFormError(err.message);
        }
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [values],
  );

  return {
    values,
    errors,
    formError,
    isSubmitting,
    handleChange,
    handleSubmit,
    setFieldError,
    setFormError,
  };
}

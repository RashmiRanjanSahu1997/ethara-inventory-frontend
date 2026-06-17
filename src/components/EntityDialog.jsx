import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from "@mui/material";
import { Controller, useForm } from "react-hook-form";

export default function EntityDialog({ open, title, fields, initialValues, onClose, onSubmit }) {
  const { control, handleSubmit, reset } = useForm({ values: initialValues });

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {fields.map((field) => (
              <Controller
                key={field.name}
                name={field.name}
                control={control}
                rules={field.rules}
                render={({ field: input, fieldState }) => (
                  <TextField
                    {...input}
                    label={field.label}
                    type={field.type ?? "text"}
                    multiline={field.multiline}
                    rows={field.multiline ? 3 : undefined}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    fullWidth
                  />
                )}
              />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>Cancel</Button>
          <Button type="submit" variant="contained">Save</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

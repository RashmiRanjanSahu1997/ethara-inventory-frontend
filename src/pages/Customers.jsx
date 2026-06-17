import { Add, Delete, Edit } from "@mui/icons-material";
import { Alert, Box, Button, IconButton, Paper, Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import EntityDialog from "../components/EntityDialog.jsx";
import PageState from "../components/PageState.jsx";
import { useApi } from "../hooks/useApi.js";
import { api, extractError } from "../services/api.js";

const emptyCustomer = { first_name: "", last_name: "", email: "", phone: "" };
const fields = [
  { name: "first_name", label: "First Name", rules: { required: "First name is required" } },
  { name: "last_name", label: "Last Name", rules: { required: "Last name is required" } },
  { name: "email", label: "Email", rules: { required: "Email is required", pattern: { value: /.+@.+\..+/, message: "Enter a valid email" } } },
  { name: "phone", label: "Phone" }
];

export default function Customers() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const loader = useMemo(() => async () => (await api.get("/customers", { params: { search } })).data, [search]);
  const { data, loading, error, reload } = useApi(loader, [loader]);
  const state = <PageState loading={loading} error={error} />;
  if (loading || error) return state;

  async function save(values) {
    try {
      editing?.id ? await api.put(`/customers/${editing.id}`, values) : await api.post("/customers", values);
      setEditing(null);
      setMessage("Customer saved");
      reload();
    } catch (err) {
      setMessage(extractError(err));
    }
  }

  async function remove(customer) {
    await api.delete(`/customers/${customer.id}`);
    setMessage("Customer deleted");
    reload();
  }

  return (
    <>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2} mb={2}>
        <Typography variant="h4" fontWeight={800}>Customers</Typography>
        <Button startIcon={<Add />} variant="contained" onClick={() => setEditing(emptyCustomer)}>Create Customer</Button>
      </Stack>
      <TextField fullWidth label="Search customers" value={search} onChange={(event) => setSearch(event.target.value)} sx={{ mb: 2 }} />
      <Paper elevation={0} sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Phone</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {data.items.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell>{customer.first_name} {customer.last_name}</TableCell><TableCell>{customer.email}</TableCell><TableCell>{customer.phone}</TableCell>
                <TableCell align="right"><IconButton onClick={() => setEditing(customer)}><Edit /></IconButton><IconButton color="error" onClick={() => remove(customer)}><Delete /></IconButton></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {data.items.length === 0 && <Box p={3}><Alert severity="info">No customers found.</Alert></Box>}
      </Paper>
      <EntityDialog open={!!editing} title={editing?.id ? "Edit Customer" : "Create Customer"} fields={fields} initialValues={editing ?? emptyCustomer} onClose={() => setEditing(null)} onSubmit={save} />
      <Snackbar open={!!message} autoHideDuration={3000} onClose={() => setMessage("")} message={message} />
    </>
  );
}

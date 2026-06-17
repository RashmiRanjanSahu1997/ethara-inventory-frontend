import { Add, Delete, Edit } from "@mui/icons-material";
import { Alert, Box, Button, IconButton, Paper, Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import EntityDialog from "../components/EntityDialog.jsx";
import PageState from "../components/PageState.jsx";
import { useApi } from "../hooks/useApi.js";
import { api, extractError } from "../services/api.js";

const emptyProduct = { sku: "", name: "", description: "", price: 0, stock_quantity: 0 };
const fields = [
  { name: "sku", label: "SKU", rules: { required: "SKU is required" } },
  { name: "name", label: "Name", rules: { required: "Name is required" } },
  { name: "description", label: "Description", multiline: true },
  { name: "price", label: "Price", type: "number", rules: { min: { value: 0, message: "Price cannot be negative" } } },
  { name: "stock_quantity", label: "Stock Quantity", type: "number", rules: { min: { value: 0, message: "Stock cannot be negative" } } }
];

export default function Products() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const loader = useMemo(() => async () => (await api.get("/products", { params: { search } })).data, [search]);
  const { data, loading, error, reload } = useApi(loader, [loader]);
  const state = <PageState loading={loading} error={error} />;
  if (loading || error) return state;

  async function save(values) {
    const payload = { ...values, price: Number(values.price), stock_quantity: Number(values.stock_quantity) };
    try {
      editing?.id ? await api.put(`/products/${editing.id}`, payload) : await api.post("/products", payload);
      setEditing(null);
      setMessage("Product saved");
      reload();
    } catch (err) {
      setMessage(extractError(err));
    }
  }

  async function remove(product) {
    await api.delete(`/products/${product.id}`);
    setMessage("Product deleted");
    reload();
  }

  return (
    <>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2} mb={2}>
        <Typography variant="h4" fontWeight={800}>Products</Typography>
        <Button startIcon={<Add />} variant="contained" onClick={() => setEditing(emptyProduct)}>Create Product</Button>
      </Stack>
      <TextField fullWidth label="Search products" value={search} onChange={(event) => setSearch(event.target.value)} sx={{ mb: 2 }} />
      <Paper elevation={0} sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead><TableRow><TableCell>SKU</TableCell><TableCell>Name</TableCell><TableCell>Price</TableCell><TableCell>Stock</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {data.items.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.sku}</TableCell><TableCell>{product.name}</TableCell><TableCell>${product.price}</TableCell><TableCell>{product.stock_quantity}</TableCell>
                <TableCell align="right"><IconButton onClick={() => setEditing(product)}><Edit /></IconButton><IconButton color="error" onClick={() => remove(product)}><Delete /></IconButton></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {data.items.length === 0 && <Box p={3}><Alert severity="info">No products found.</Alert></Box>}
      </Paper>
      <EntityDialog open={!!editing} title={editing?.id ? "Edit Product" : "Create Product"} fields={fields} initialValues={editing ?? emptyProduct} onClose={() => setEditing(null)} onSubmit={save} />
      <Snackbar open={!!message} autoHideDuration={3000} onClose={() => setMessage("")} message={message} />
    </>
  );
}

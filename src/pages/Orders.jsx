import { Add, Visibility } from "@mui/icons-material";
import { Alert, Box, Button, Dialog, DialogContent, DialogTitle, FormControl, IconButton, InputLabel, MenuItem, Paper, Select, Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import PageState from "../components/PageState.jsx";
import { useApi } from "../hooks/useApi.js";
import { api, extractError } from "../services/api.js";

export default function Orders() {
  const [open, setOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [message, setMessage] = useState("");
  const { data, loading, error, reload } = useApi(async () => (await api.get("/orders")).data, []);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    Promise.all([api.get("/customers"), api.get("/products")]).then(([customerResponse, productResponse]) => {
      setCustomers(customerResponse.data.items);
      setProducts(productResponse.data.items);
    });
  }, []);

  const state = <PageState loading={loading} error={error} />;
  if (loading || error) return state;

  async function viewOrder(orderId) {
    setSelectedOrder((await api.get(`/orders/${orderId}`)).data);
  }

  async function saveOrder(payload) {
    try {
      await api.post("/orders", {
        customer_id: payload.customer_id,
        items: payload.items.map((item) => ({ product_id: item.product_id, quantity: Number(item.quantity) }))
      });
      setOpen(false);
      setMessage("Order created");
      reload();
    } catch (err) {
      setMessage(extractError(err));
    }
  }

  return (
    <>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2} mb={2}>
        <Typography variant="h4" fontWeight={800}>Orders</Typography>
        <Button startIcon={<Add />} variant="contained" onClick={() => setOpen(true)}>Create Order</Button>
      </Stack>
      <Paper elevation={0} sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead><TableRow><TableCell>Date</TableCell><TableCell>Status</TableCell><TableCell>Total</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {data.items.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{new Date(order.created_at).toLocaleString()}</TableCell><TableCell>{order.status}</TableCell><TableCell>${order.total_amount}</TableCell>
                <TableCell align="right"><IconButton onClick={() => viewOrder(order.id)}><Visibility /></IconButton></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {data.items.length === 0 && <Box p={3}><Alert severity="info">No orders found.</Alert></Box>}
      </Paper>
      <OrderDialog open={open} customers={customers} products={products} onClose={() => setOpen(false)} onSubmit={saveOrder} />
      <OrderDetails order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      <Snackbar open={!!message} autoHideDuration={4000} onClose={() => setMessage("")} message={message} />
    </>
  );
}

function OrderDialog({ open, customers, products, onClose, onSubmit }) {
  const { control, handleSubmit, watch } = useForm({ defaultValues: { customer_id: "", items: [{ product_id: "", quantity: 1 }] } });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const watchedItems = watch("items");
  const total = watchedItems.reduce((sum, item) => {
    const product = products.find((candidate) => candidate.id === item.product_id);
    return sum + (product ? Number(product.price) * Number(item.quantity || 0) : 0);
  }, 0);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Create Order</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={2}>
            <Controller
              name="customer_id"
              control={control}
              rules={{ required: "Customer is required" }}
              render={({ field }) => (
                <FormControl fullWidth><InputLabel>Customer</InputLabel><Select {...field} label="Customer">{customers.map((customer) => <MenuItem key={customer.id} value={customer.id}>{customer.first_name} {customer.last_name}</MenuItem>)}</Select></FormControl>
              )}
            />
            {fields.map((field, index) => (
              <Stack key={field.id} direction={{ xs: "column", md: "row" }} spacing={2}>
                <Controller
                  name={`items.${index}.product_id`}
                  control={control}
                  rules={{ required: "Product is required" }}
                  render={({ field: productField }) => (
                    <FormControl fullWidth><InputLabel>Product</InputLabel><Select {...productField} label="Product">{products.map((product) => <MenuItem key={product.id} value={product.id}>{product.name} - ${product.price} ({product.stock_quantity} in stock)</MenuItem>)}</Select></FormControl>
                  )}
                />
                <Controller name={`items.${index}.quantity`} control={control} render={({ field: quantityField }) => <TextField {...quantityField} type="number" label="Quantity" sx={{ width: 160 }} />} />
                <Button color="error" onClick={() => remove(index)} disabled={fields.length === 1}>Remove</Button>
              </Stack>
            ))}
            <Button onClick={() => append({ product_id: "", quantity: 1 })}>Add Product</Button>
            <Typography variant="h6">Live total: ${total.toFixed(2)}</Typography>
            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <Button onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="contained">Create</Button>
            </Stack>
          </Stack>
        </DialogContent>
      </form>
    </Dialog>
  );
}

function OrderDetails({ order, onClose }) {
  return (
    <Dialog open={!!order} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Order Details</DialogTitle>
      <DialogContent>
        {order && (
          <Stack spacing={2}>
            <Typography><strong>Customer:</strong> {order.customer.first_name} {order.customer.last_name}</Typography>
            <Typography><strong>Total:</strong> ${order.total_amount}</Typography>
            <Table>
              <TableHead><TableRow><TableCell>Product</TableCell><TableCell>Qty</TableCell><TableCell>Unit Price</TableCell><TableCell>Line Total</TableCell></TableRow></TableHead>
              <TableBody>{order.items.map((item) => <TableRow key={item.id}><TableCell>{item.product.name}</TableCell><TableCell>{item.quantity}</TableCell><TableCell>${item.unit_price}</TableCell><TableCell>${item.line_total}</TableCell></TableRow>)}</TableBody>
            </Table>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
}

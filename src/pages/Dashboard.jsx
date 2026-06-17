import { Alert, List, ListItem, ListItemText, Paper, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";
import PageState from "../components/PageState.jsx";
import StatCard from "../components/StatCard.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../services/api.js";

export default function Dashboard() {
  const { data, loading, error } = useApi(async () => (await api.get("/dashboard")).data, []);
  const state = <PageState loading={loading} error={error} />;
  if (loading || error) return state;

  return (
    <>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Dashboard
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><StatCard label="Products" value={data.total_products} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><StatCard label="Customers" value={data.total_customers} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><StatCard label="Orders" value={data.total_orders} /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><StatCard label="Revenue" value={`$${data.total_revenue}`} /></Grid>
      </Grid>
      <Paper elevation={0} sx={{ mt: 3, p: 3 }}>
        <Typography variant="h6" fontWeight={700}>Low Stock Alerts</Typography>
        {data.low_stock_products.length === 0 ? (
          <Alert severity="success" sx={{ mt: 2 }}>All inventory levels look healthy.</Alert>
        ) : (
          <List>
            {data.low_stock_products.map((product) => (
              <ListItem key={product.id} divider>
                <ListItemText primary={`${product.name} (${product.sku})`} secondary={`${product.stock_quantity} units remaining`} />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>
    </>
  );
}

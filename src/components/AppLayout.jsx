import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SpaceDashboardOutlinedIcon from "@mui/icons-material/SpaceDashboardOutlined";
import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from "@mui/material";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: <SpaceDashboardOutlinedIcon /> },
  { label: "Products", path: "/products", icon: <Inventory2OutlinedIcon /> },
  { label: "Customers", path: "/customers", icon: <PeopleAltOutlinedIcon /> },
  { label: "Orders", path: "/orders", icon: <ReceiptLongOutlinedIcon /> }
];

export default function AppLayout({ children }) {
  const location = useLocation();
  return (
    <Box>
      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ gap: 2, flexWrap: "wrap" }}>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 800 }}>
            Ethara Inventory
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                color="inherit"
                startIcon={item.icon}
                variant={location.pathname === item.path ? "outlined" : "text"}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {children}
      </Container>
    </Box>
  );
}

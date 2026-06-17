import { Alert, Box, CircularProgress } from "@mui/material";

export default function PageState({ loading, error }) {
  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: 240 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (error) return <Alert severity="error">{error}</Alert>;
  return null;
}

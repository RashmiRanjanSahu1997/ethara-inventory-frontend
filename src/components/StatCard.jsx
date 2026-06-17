import { Card, CardContent, Typography } from "@mui/material";

export default function StatCard({ label, value }) {
  return (
    <Card elevation={0}>
      <CardContent>
        <Typography color="text.secondary" variant="body2">
          {label}
        </Typography>
        <Typography variant="h4" fontWeight={800}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

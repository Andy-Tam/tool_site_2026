import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Container, Typography } from "@mui/material";
import { locale } from "../config/locale";

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 8, sm: 12 }, textAlign: "center" }}>
      <Typography
        variant="overline"
        color="primary"
        sx={{ fontWeight: 700, letterSpacing: "0.22em" }}
      >
        404
      </Typography>
      <Typography variant="h4" component="h1" sx={{ mt: 1, mb: 2 }}>
        {locale.notFound.title}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        {locale.notFound.body}
      </Typography>
      <Box>
        <Button variant="contained" disableElevation component={RouterLink} to="/">
          {locale.nav.backHome}
        </Button>
      </Box>
    </Container>
  );
}

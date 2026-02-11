import { Box, CircularProgress, Typography } from '@mui/material';
import type { ReactNode } from 'react';

const SuspenseLoader = ({ label }: { label?: ReactNode }): JSX.Element => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="40vh"
      gap={2}
    >
      <CircularProgress />
      {label ? <Typography>{label}</Typography> : null}
    </Box>
  );
};

export default SuspenseLoader;

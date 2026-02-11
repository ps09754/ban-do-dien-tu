import { Card, CardContent, CardMedia, Stack, Typography } from '@mui/material';
import { useSuspenseQuery } from '@tanstack/react-query';
import { fetchEvents } from '../api/eventsApi';

const EventList = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['events'], queryFn: fetchEvents });

  return (
    <Stack spacing={2}>
      {data.items.map((event) => (
        <Card key={event._id} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {event.banner ? (
            <CardMedia component="img" height="200" image={event.banner} alt={event.title} />
          ) : null}
          <CardContent>
            <Typography variant="h6">{event.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {new Date(event.startDate).toLocaleDateString()} - {new Date(event.endDate).toLocaleDateString()}
            </Typography>
            <Typography>{event.description}</Typography>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
};

export default EventList;

import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.REDIS,
    options: {
      host: 'localhost',
      port: 6379,
    },
  });

  process.on('SIGINT', () => {
    app
      .close()
      .then(() =>
        console.log('SIGINT signal received. Shutting down gracefully...'),
      )
      .catch(() => console.log('Error shutting down application gracefully'));
  });

  process.on('SIGTERM', () => {
    app
      .close()
      .then(() => console.info('SIGTERM signal received. Shutting down...'))
      .catch(() =>
        console.log('SIGTERM received but, could not shut down application'),
      );
  });

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 4000, () =>
    console.log(`app is running on port ${process.env.PORT ?? 4000}`),
  );

  process.on('unhandledRejection', () => {
    app
      .close()
      .then(() => {
        // Only shutdown for critical application errors
        console.error('Critical error detected, shutting down...');
        process.exit(1);
      })
      .catch((err) => console.log(err));
  });
}
void bootstrap();

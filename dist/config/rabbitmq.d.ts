import { type Channel } from 'amqplib';
export declare function connectRabbitMQ(): Promise<void>;
export declare function getChannel(): Channel;

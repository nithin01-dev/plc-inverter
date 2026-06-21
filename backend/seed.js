import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Product from './models/Product.js';

const seedProducts = [
  // PLCs
  {
    name: 'SIMATIC S7-1200 CPU 1214C',
    category: 'PLC',
    brand: 'Siemens',
    modelNumber: '6ES7214-1AG40-0XB0',
    description: 'The modular SIMATIC S7-1200 controller is the core of our offering for simple but highly precise automation tasks. The CPU 1214C features compact design, integrated IOs, and robust communication via PROFINET.',
    specs: {
      'Digital Inputs': '14 (24V DC)',
      'Digital Outputs': '10 (Transistor / Relay)',
      'Analog Inputs': '2 (0-10V DC)',
      'Analog Outputs': 'None',
      'Work Memory': '100 KB',
      'Supply Voltage': '24V DC / 120-230V AC',
      'Protocols': 'PROFINET, TCP/IP, Modbus TCP',
      'Protection Rating': 'IP20'
    },
    imageUrl: '/images/plc_siemens.png',
    featured: true
  },
  {
    name: 'Modicon M221 Logic Controller',
    category: 'PLC',
    brand: 'Schneider Electric',
    modelNumber: 'TM221C16R',
    description: 'Achieve benchmark performance while increasing profitability with the Modicon M221. It is designed for simple machine control and offers class-leading capabilities in a compact DIN-rail form factor.',
    specs: {
      'Digital Inputs': '9 (24V DC)',
      'Digital Outputs': '7 (Relay)',
      'Analog Inputs': '2 (0-10V DC)',
      'Work Memory': '640 KB',
      'Supply Voltage': '100-240V AC',
      'Protocols': 'Modbus Serial, Modbus TCP, Ethernet',
      'Protection Rating': 'IP20'
    },
    imageUrl: '/images/plc_siemens.png',
    featured: false
  },
  // Inverters
  {
    name: 'ACS580 General Purpose Drive',
    category: 'Inverter',
    brand: 'ABB',
    modelNumber: 'ACS580-01-04A1-4',
    description: 'The ACS580 is an all-compatible variable frequency drive designed to control a broad range of applications with effortless energy efficiency. Built-in features such as an EMC filter, Modbus interface, and safe torque off simplify installation.',
    specs: {
      'Power Rating': '1.5 kW / 2.0 HP',
      'Input Voltage': '380 - 480V AC (3-Phase)',
      'Output Frequency': '0 - 500 Hz',
      'Nominal Current': '4.1 A',
      'Control Mode': 'Scalar, Vector Control',
      'Enclosure Class': 'IP21 / UL Type 1',
      'Communication': 'Embedded Modbus RTU, Optional PROFINET'
    },
    imageUrl: '/images/inverter_vfd.png',
    featured: true
  },
  {
    name: 'Altivar Machine ATV320 VFD',
    category: 'Inverter',
    brand: 'Schneider Electric',
    modelNumber: 'ATV320U22N4C',
    description: 'The Altivar Machine ATV320 drive is a variable speed drive for three-phase synchronous and asynchronous motors. It meets the requirements of simple and advanced machine applications.',
    specs: {
      'Power Rating': '2.2 kW / 3.0 HP',
      'Input Voltage': '380 - 500V AC (3-Phase)',
      'Output Frequency': '0.1 - 599 Hz',
      'Nominal Current': '5.5 A',
      'Control Mode': 'Sensorless Vector Control, V/F Ratio',
      'Enclosure Class': 'IP20',
      'Communication': 'Modbus, CANopen, Optional EtherNet/IP'
    },
    imageUrl: '/images/inverter_vfd.png',
    featured: false
  },
  // Displays
  {
    name: 'SIMATIC HMI KTP700 Basic Panel',
    category: 'Display',
    brand: 'Siemens',
    modelNumber: '6AV2123-2GB03-0AX0',
    description: 'The SIMATIC HMI KTP700 Basic features a 7-inch widescreen display and combined touch/key operation. It offers high-resolution screens for basic machinery status visualization and automation diagnostics.',
    specs: {
      'Display Size': '7.0 inch',
      'Resolution': '800 x 480 pixels',
      'Colors': '64,000 colors',
      'Interface': 'PROFINET / RJ45',
      'Backlight Life': '20,000 hours',
      'Housing Material': 'Plastic',
      'Protection Rating': 'IP65 (Front) / IP20 (Rear)'
    },
    imageUrl: '/images/hmi_display.png',
    featured: true
  },
  {
    name: 'Harmony GTO Touch Panel',
    category: 'Display',
    brand: 'Schneider Electric',
    modelNumber: 'HMIGTO2310',
    description: 'The Magelis GTO touch panel display provides highly intuitive graphical interfaces for industrial machines. It delivers vivid display capability and flexible networking for advanced automation setups.',
    specs: {
      'Display Size': '5.7 inch',
      'Resolution': '320 x 240 pixels (QVGA)',
      'Colors': '65,536 colors',
      'Interface': 'Ethernet TCP/IP, Modbus Serial',
      'Backlight Life': '50,000 hours',
      'Housing Material': 'Aluminum Alloy',
      'Protection Rating': 'IP65 (Front)'
    },
    imageUrl: '/images/hmi_display.png',
    featured: false
  }
];

const seedDB = async () => {
  await connectDB();
  try {
    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products.');

    // Insert seed data
    await Product.insertMany(seedProducts);
    console.log('Seeded database with products.');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

seedDB();

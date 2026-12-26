# MachineSim domain model

The machine domain lives in `src/features/machines/domain` and is independent of Next.js, React, Zustand, and UI components. The model is plain TypeScript; matching Zod schemas validate external and in-memory data at application boundaries.

## Entities

- **Machine** owns its components and physical connections and records creation/update timestamps.
- **Component** is a discriminated union of motor, gearbox, shaft, bearing, pulley, and conveyor. Each type has an explicit specification shape; manufacturers and models are optional, and metadata is an extensible scalar-value map.
- **Connection** links two component IDs and has a string connection type. Mechanical and electrical are initially presented in the UI; the model accepts additional types such as hydraulic, pneumatic, and fluid.
- **Simulation** stores machine ID, operating conditions, status, and optional structured results. It has no dependency on the UI and does not perform simulation calculations.

`machine-operations.ts` contains pure machine creation and configuration operations, including referential-integrity checks for connections and component updates. `component-factory.ts` provides typed baseline specifications when components are added. The Zustand store seeds the example fixture and persists machine data, including schematic node positions, in browser local storage.

## Example fixture

`fixtures.ts` exports a motor-driven packaging conveyor: motor → gearbox → shaft → drive pulley → belt conveyor. It is loaded as the initial machine in the Zustand store and has a starting schematic layout.

## Decisions and limitations

- Domain rules, entity types, and validation schemas are separated from state and UI.
- Each component type owns a distinct specification interface instead of a shared bag of optional fields.
- Connection type is open to future values while the initial UI offers mechanical and electrical choices.
- Machine data and diagram positions are stored in browser local storage; there is no cross-device or server persistence.
- Component addition supplies baseline specifications. Component identity, type, and deletion are not editable; specifications and descriptive fields can be edited.
- Simulation execution, physics, 3D rendering, authentication, and machine control are not implemented.

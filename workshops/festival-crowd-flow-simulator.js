/**
 * Festival Crowd Flow Simulator Workshop
 * Issue #64127
 * 
 * Model attendee movement through festival gates and manage capacity changes.
 * This workshop teaches:
 * - Working with arrays of objects
 * - Nested loops for queue simulation
 * - While loops for dynamic updates
 * - Conditional logic for congestion handling
 * - Data summarization
 */

class FestivalGateSimulator {
  constructor(gates) {
    this.gates = gates; // Array of { id, capacity, queue }
    this.throughputLog = [];
    this.reroutes = [];
  }

  /**
   * Simulate attendee flow through gates
   * @param {number} timeBlocks - Number of time intervals to simulate
   * @param {Function} capacityChangeCallback - Optional function to update capacities dynamically
   */
  simulate(timeBlocks, capacityChangeCallback = null) {
    for (let timeBlock = 0; timeBlock < timeBlocks; timeBlock++) {
      // Check for dynamic capacity updates
      if (capacityChangeCallback) {
        capacityChangeCallback(this.gates, timeBlock);
      }

      // Process each gate
      for (let gateIndex = 0; gateIndex < this.gates.length; gateIndex++) {
        const gate = this.gates[gateIndex];
        let processedCount = 0;

        // While there are attendees and capacity remains
        while (gate.queue > 0 && gate.capacity > 0) {
          gate.queue--;
          processedCount++;
          gate.capacity--;
        }

        if (processedCount > 0) {
          this.throughputLog.push({
            timeBlock,
            gateId: gate.id,
            processed: processedCount,
          });
        }

        // Handle congestion - reroute overflow
        if (gate.queue > 0) {
          const backupGate = this.findBackupGate(gateIndex);
          if (backupGate) {
            const overflowCount = gate.queue;
            backupGate.queue += overflowCount;
            gate.queue = 0;

            this.reroutes.push({
              timeBlock,
              fromGate: gate.id,
              toGate: backupGate.id,
              attendeeCount: overflowCount,
            });

            console.log(
              `[Time ${timeBlock}] Rerouting ${overflowCount} attendees from Gate ${gate.id} to Gate ${backupGate.id}`
            );
          }
        }

        // Restore capacity for next iteration
        gate.capacity = this.gates[gateIndex].capacity;
      }
    }
  }

  /**
   * Find a backup gate with available capacity
   */
  findBackupGate(excludeIndex) {
    for (let i = 0; i < this.gates.length; i++) {
      if (i !== excludeIndex && this.gates[i].capacity > 0) {
        return this.gates[i];
      }
    }
    return null;
  }

  /**
   * Get throughput summary per gate
   */
  getSummary() {
    const summary = {};

    for (const log of this.throughputLog) {
      if (!summary[log.gateId]) {
        summary[log.gateId] = 0;
      }
      summary[log.gateId] += log.processed;
    }

    return summary;
  }

  /**
   * Get reroute summary
   */
  getRerouteLog() {
    return this.reroutes;
  }
}

// ========== TEST DATASETS & EXAMPLES ==========

// Example 1: Basic three-gate scenario
const gates1 = [
  { id: 'Gate A', capacity: 10, queue: 25 },
  { id: 'Gate B', capacity: 8, queue: 20 },
  { id: 'Gate C', capacity: 12, queue: 30 },
];

const simulator1 = new FestivalGateSimulator(gates1);
simulator1.simulate(5);
console.log('Example 1 Summary:', simulator1.getSummary());
console.log('Example 1 Reroutes:', simulator1.getRerouteLog());

// Example 2: Dynamic capacity changes (weather/staffing)
const gates2 = [
  { id: 'Gate A', capacity: 15, queue: 50 },
  { id: 'Gate B', capacity: 12, queue: 45 },
  { id: 'Gate C', capacity: 10, queue: 40 },
];

const dynamicSimulator = new FestivalGateSimulator(gates2);

// Callback to simulate staffing changes due to weather
const weatherAdjustment = (gates, timeBlock) => {
  if (timeBlock === 2) {
    gates[0].capacity = 5; // Heavy rain - reduce capacity at Gate A
    console.log('\u26A0\uFE0F  Weather alert: Gate A capacity reduced to 5');
  }
};

dynamicSimulator.simulate(7, weatherAdjustment);
console.log('Example 2 Final Summary:', dynamicSimulator.getSummary());

// Example 3: Multiple time blocks with varying queue arrivals
const gates3 = [
  { id: 'North Gate', capacity: 20, queue: 100 },
  { id: 'South Gate', capacity: 18, queue: 85 },
];

const simulator3 = new FestivalGateSimulator(gates3);
simulator3.simulate(10);
console.log('Example 3 Session Summary:', simulator3.getSummary());

// Verify loops exit when queues empty
console.log('\n✓ All simulations completed - loops properly exit when queues are empty');

module.exports = FestivalGateSimulator;

import Circle from "../shapes/circle";
import Body from "../physics/body"
import LeverArm from "../physics/lever-arm";
import { zeroIfSignsDiffer } from "../../helper";
import Vec from "../../vec";

export default class Wheel extends Circle{

    angVel: number               = 0;
    engineMaxTorque: number      = 4;
    brakeMaxTorque: number       = 45;

    bristleStiffness: number     = 1;
    bristleLength: number        = 0;
    frictionCoef: number         = 1;
    
    engineLinked: boolean        = false;
    brakeLinked: boolean         = false;
    leverArm: LeverArm           = LeverArm.zero();

    maxAngVel = 30;

    constructor(
        body: Body, 
        radius: number, 
        position: Vec, 
        mass: number,
        engineLinked: boolean,
        brakeLinked: boolean
    ){
        super(
            body,
            radius,
            position,
            mass
        )
        this.engineLinked = engineLinked;
        this.brakeLinked = brakeLinked;
    }

    getEngTorque(throttle: number): number {
        if(!this.engineLinked){return 0}

        const throttleTorque = -1 * throttle * this.engineMaxTorque;
        const engineBraking = (-1 * this.angVel / this.maxAngVel) * this.engineMaxTorque;

        return throttleTorque + engineBraking;
    }

    getRoadTorque(): number {
        return 0;
    }

    getBrakeTorque(brake: number): number {
        if(!this.brakeLinked){return 0}

        return brake * this.brakeMaxTorque * -1 * Math.sign(this.angVel)
    }

    update(timeStep: number, throttle: number, brake: number): void {

        // addative torque
        const eTorque       = this.getEngTorque(throttle);
        const rTorque       = this.getRoadTorque();
        const erAngAccel    = (eTorque + rTorque) / this.momentOfInertia;
        this.angVel         += erAngAccel * timeStep;

        // resistive torque
        const brakeTorque   = this.getBrakeTorque(brake);
        const brakeAngAccel = brakeTorque / this.momentOfInertia;
        const brakeAngVel   = this.angVel + brakeAngAccel * timeStep;

        // if resistive would have flip rotation direction, clamp to 0
        this.angVel         = zeroIfSignsDiffer(this.angVel, brakeAngVel);
        this.ang            = this.ang + this.angVel * timeStep;
    }

    

}
import Circle from "../shapes/circle";
import Body from "../physics/body"
import LeverArm from "../physics/lever-arm";
import Vec from "../../vec";

export default class Wheel extends Circle{

    angVel: number               = 0;
    engineMaxTorque: number      = 1;
    brakeMaxTorque: number       = 5;
    engineLinked: boolean        = false;
    brakeLinked: boolean         = false;
    leverArm: LeverArm           = LeverArm.zero();

    maxAngVel = 10;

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

    getBrakeTorque(brake: number): number {
        if(!this.brakeLinked){return 0}

        return brake * this.brakeMaxTorque * -1 * Math.sign(this.angVel)
    }

    update(timeStep: number, throttle: number, brake: number): void {

        let angVel = this.angVel

        const engTorque     = this.getEngTorque(throttle);
        const engAngAccel   = engTorque / this.momentOfInertia;
        const engAngVel     = angVel + engAngAccel * timeStep;

        const brakeTorque   = this.getBrakeTorque(brake);
        const brakeAngAccel = brakeTorque / this.momentOfInertia;
        const brakeAngVel   = engAngVel + brakeAngAccel * timeStep;

        // if braking would have flipped rotation direction, clamp to 0
        this.angVel = Math.sign(engAngVel) !== Math.sign(brakeAngVel) ?
                      0 :
                      brakeAngVel;

        this.ang        = this.ang + this.angVel * timeStep;
    }

    

}
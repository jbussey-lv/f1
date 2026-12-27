import Circle from "../shapes/circle";
import Cart from "./cart"
import LeverArm from "../physics/lever-arm";
import { zeroIfSignsDiffer } from "../../helper";
import Vec from "../../vec";

export default class Wheel extends Circle{

    angVel: number               = 0;
    brakeMaxTorque: number       = 45;

    frictionCoef: number         = 1;

    bristleStiffness: number     = 5;
    bristleTip: Vec              = Vec.zero();
    bristleDampingCoef: number   = 0.2;
    
    engineLinked: boolean        = false;
    brakeLinked: boolean         = false;


    cart: Cart;

    constructor(
        cart: Cart, 
        radius: number, 
        position: Vec, 
        mass: number,
        engineLinked: boolean,
        brakeLinked: boolean
    ){
        super(
            cart,
            radius,
            position,
            mass
        )
        this.cart = cart;
        this.engineLinked = engineLinked;
        this.brakeLinked = brakeLinked;
        this.bristleTip = position;
    }

    get leverArm(): LeverArm{
        return new LeverArm(
            this.arm,
            this.force
        );
    }

    get force(): Vec{

        return this.engineLinked ? 
               Vec.fromXandY(2,0) : 
               Vec.zero();
    }

    getEngTorque(): number {
        if(!this.engineLinked){return 0}

        return this.cart.engTorque;
    }

    getRoadTorque(): number {
        return 0;
    }

    getBrakeTorque(brake: number): number {
        if(!this.brakeLinked){return 0}

        return brake * this.brakeMaxTorque * -1 * Math.sign(this.angVel)
    }

    update(timeStep: number, brake: number): void {

        // addative torque
        const eTorque       = this.getEngTorque();
        const rTorque       = this.getRoadTorque();
        const erAngAccel    = (eTorque + rTorque) / this.momentOfInertia;
        this.angVel         += erAngAccel * timeStep;

        // resistive torque
        const brakeTorque   = this.getBrakeTorque(brake);
        const brakeAngAccel = brakeTorque / this.momentOfInertia;
        const brakeAngVel   = this.angVel + brakeAngAccel * timeStep;

        // if resistive would have flip rotation direction, clamp to 0
        this.angVel         = zeroIfSignsDiffer(this.angVel, brakeAngVel);
        const angleDiff     = this.angVel * timeStep;
        this.ang            += this.angVel * timeStep;

        this.bristleTip     = this.bristleTip.addX(-angleDiff * this.radius);
    }

    

}
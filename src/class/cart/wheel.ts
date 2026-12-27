import Circle from "../shapes/circle";
import Cart from "./cart"
import LeverArm from "../physics/lever-arm";
import { clampAbsolute, zeroIfSignsDiffer } from "../../helper";
import Vec from "../../vec";

export default class Wheel extends Circle{

    angVel: number               = 0;
    brakeMaxTorque: number       = 450;

    frictionCoef: number         = 10;

    bristleStiffness: number     = 10000;
    _bristleTip: Vec | null      = null;
    _bristleForce: Vec           = Vec.zero();
    bristleDampingCoef: number   = 600;
    
    engineLinked: boolean        = false;
    brakeLinked: boolean         = false;

    maxAngVel: number = 50;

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
    }

    get bristleTip(): Vec {
        if(this._bristleTip === null){
            this._bristleTip = this.absolutePosition
        }
        return this._bristleTip;
    }

    set bristleTip(position: Vec){
        this._bristleTip = position;
    }

    get leverArm(): LeverArm{
        return new LeverArm(
            this.arm,
            this.bristleForce
        );
    }

    get bristleDisplacement(): Vec {
        return this.bristleTip.subtract(this.absolutePosition);
    }

    get scalarRelativeSlipVelocity(): number {
        return this.angVel*this.radius;
    }

    get slipVelocity(): Vec {
        return this.absoluteVelocity.addX(this.scalarRelativeSlipVelocity);
    }

    updateBristleForce() {

        const d = this.bristleDisplacement; 

        this._bristleForce = d.multiply(this.bristleStiffness)
                .subtract(this.slipVelocity.multiply(this.bristleDampingCoef));
    }

    get bristleForce(): Vec{
        return this._bristleForce;
    }

    getRoadTorque(): number {
        return this.bristleForce.x * this.radius;
    }

    getBrakeTorque(brake: number): number {
        if(!this.brakeLinked){return 0}

        return brake * this.brakeMaxTorque * -1 * Math.sign(this.angVel)
    }

    update(timeStep: number, brake: number, engTorque: number): void {

        this.updateBristleForce();

        // addative torque
        const eTorque       = this.engineLinked ? engTorque : 0;
        const rTorque       = this.getRoadTorque();
        const erAngAccel    = (eTorque + rTorque) / this.momentOfInertia;
        this.angVel         += erAngAccel * timeStep;

        // resistive torque
        const brakeTorque   = this.getBrakeTorque(brake);
        const brakeAngAccel = brakeTorque / this.momentOfInertia;
        const brakeAngVel   = this.angVel + brakeAngAccel * timeStep;

        // if resistive would have flip rotation direction, clamp to 0
        this.angVel         = zeroIfSignsDiffer(this.angVel, brakeAngVel);
        this.angVel = clampAbsolute(this.angVel, this.maxAngVel);
        
        const angleDiff     = this.angVel * timeStep;
        this.ang            += angleDiff;

        this.bristleTip     = this.bristleTip.addX(-angleDiff * this.radius);
    }

    

}
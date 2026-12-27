import Circle from "../shapes/circle";
import Cart from "./cart"
import LeverArm from "../physics/lever-arm";
import { clampAbsolute, zeroIfSignsDiffer } from "../../helper";
import Vec from "../../vec";

export default class Wheel extends Circle{

    angVel: number               = 0;
    brakeMaxTorque: number       = 1850;

    frictionCoef: number         = .5;

    bristleStiffness: number     = 10000;
    bristleDisplacement: Vec     = Vec.zero();
    bristleForce: Vec            = Vec.zero();
    bristleDampingCoef: number   = 800;
    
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

    get leverArm(): LeverArm{
        return new LeverArm(
            this.arm,
            this.bristleForce
        );
    }

    get scalarRelativeSlipVelocity(): number {
        return this.angVel*this.radius;
    }

    get slipVelocity(): Vec {
        return this.absoluteVelocity.addX(this.scalarRelativeSlipVelocity);
    }

    getMaxFrictionForceMag(noramlForce: number): number {
        return Math.abs(noramlForce * this.frictionCoef)
    }

    updateBristleDisplacement(rollDiff: number, normalForce: number){
        let newDisplacement = this.bristleDisplacement.addX(-rollDiff - this.absoluteVelocity.x);

        const forceMag = newDisplacement.mag * this.bristleStiffness;
        const maxForceMag = this.getMaxFrictionForceMag(normalForce);

        if(forceMag > maxForceMag){
            newDisplacement = newDisplacement.setMag(maxForceMag / this.bristleStiffness);
        }

        this.bristleDisplacement = newDisplacement;
    }


    updateBristleForce(noramlForce: number) {

        const d = this.bristleDisplacement;

        const maxForceMag = this.getMaxFrictionForceMag(noramlForce)

        let newBristleForce = d.multiply(this.bristleStiffness)
                .subtract(this.slipVelocity.multiply(this.bristleDampingCoef));

        if(newBristleForce.mag > maxForceMag){
            newBristleForce = newBristleForce.setMag(maxForceMag);
        }

        this.bristleForce = newBristleForce
    }

    getRoadTorque(): number {
        return this.bristleForce.x * this.radius;
    }

    getBrakeTorque(brake: number): number {
        if(!this.brakeLinked){return 0}

        return brake * this.brakeMaxTorque * -1 * Math.sign(this.angVel)
    }

    update(timeStep: number, brake: number, engTorque: number, normalForce: number): void {

        this.updateBristleForce(normalForce);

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
        this.angVel         = clampAbsolute(this.angVel, this.maxAngVel);
        
        const angleDiff     = this.angVel * timeStep;
        const rollDiff      = angleDiff * this.radius;
        this.ang            += angleDiff;

        this.updateBristleDisplacement(rollDiff, normalForce);
    }

    

}
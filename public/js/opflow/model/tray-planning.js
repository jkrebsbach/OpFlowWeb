define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function trayPlanning() {
        return {
        };
    }

    // Public API
    return {
        
        getTrayPlanning: function (trayPlanId, successCallback) {
            opflowXhr.get(
                '/api/trayplan/trayplan/' + trayPlanId,
                {
                },
                successCallback
            );
        },

        updateTrayPlan: function (trayPlanId, planName, specialtyId, instruments, successCallback) {
            opflowXhr.post(
                '/api/trayplan/trayplan/' + trayPlanId,
                {
                    PlanName: planName,
                    SpecialtyID: specialtyId,
                    Instruments: instruments
                },
                successCallback
            );
        }
    };
});
define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function schedule() {
        return {
            SurgeryID: null,
            SpecialtyID: null,
            ProviderID: null,
            LocationID: null,
            PatientID: null,
            CardID: null,
            CaseID: null,
            ProcedureID: null,
            BundleID: null,
            RoomID: null,
            FlowID: null,
            SurgeryStatus: null,
            ProcedureDescription: null,
            BundleDescription: null,
            CardDescription: null,
            FlowDescription: null,
            RoomDescription: null,
            SurgeonFirstName: null,
            SurgeonLastName: null,
            FlowStepDescription: null,
            ScheduleDate: null,
            ScheduleTime: null,
            EstDelayMinutes: null

        };
    }

    // Public API
    return {

        /**
         * Returns an empty Card object.
         * @return Card
         */
        new: function() {
            return schedule();
        },

        /**
         * Returns an array of schedule objects.
         * @return array
         */
        find: function() {

            console.log('opflow/model/schedule:find()');

            opflowXhr.get(
                '/api/Surgery/cases',
                {
                    userId:1,
                    providerId:1,
                    locationId:1,
                    scheduleDate:'01/19/2018',
                    roomId:null
                },
                function() { console.log('Returned to find method'); }
            );
        },

        /**
         * Returns the Card having the specified id.
         * @param id
         */
        get: function(id) {

        },

        /**
         * Saves the provided card object.  If id is provided, updates; otherwise creates new.
         * @param scheduleObject
         */
        save: function(scheduleObject) {

        },

        /**
         * Deletes the card having the specified id.
         * @param id
         */
        delete: function(id) {

        }
    };
});
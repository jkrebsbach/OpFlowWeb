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
         * Returns entities needed for various header entities.
         * @return array
         */
        getHeader: function (successCallback) {

            opflowXhr.get(
                '/api/Surgery/searchScreen',
                {
                },
                successCallback
            );
        },

        /**
         * Returns an array of schedule objects.
         * @return array
         */
        find: function(_userId, _providerId, _locationId, _scheduleDate, _roomId ) {

            console.log('opflow/model/schedule:find()');

            opflowXhr.get(
                '/api/Surgery/cases',
                {
                    userId:_userId,
                    providerId:_providerId,
                    locationId:_locationId,
                    scheduleDate:_scheduleDate, //'01/19/2018',
                    roomId:_roomId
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
define(['jquery','opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function surgery() {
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
            UserID: null,
            UserRoleID: null,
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
         * @return Surgery
         */
        new: function() {
            return surgery();
        },

        /**
         * Returns an array of Surgery objects.
         * @return array
         */
        find: function() {

            console.log('opflow/model/new-surgery:find()');

            opflowXhr.get(
                '/api/Surgery',
                {
                    patientId: 1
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
         * @param cardObject
         */
        save: function(cardObject) {

        },

        /**
         * Deletes the card having the specified id.
         * @param id
         */
        delete: function(id) {

        }
    };
});
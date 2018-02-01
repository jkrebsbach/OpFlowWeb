define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function card() {
        return {
            CardId: null,
            ProcedureID: null,
            SpecialtyID: null,
            ProcedureDescription: null,
            CardDescription: null
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Card object.
         * @return Card
         */
        new: function() {
            return card();
        },

        /**
         * Returns an array of Card objects.
         * @return array
         */
        find: function() {

            console.log('opflow/model/cards:find()');

            opflowXhr.get(
                '/api/Patient',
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
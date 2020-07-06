/**
 * /useradmin.html page.
 */
define(['jquery', 
    'handlebars', 
    'moment',
    'datepicker',
    'opflow/model/cards',  
    'opflow/model/specialty',  
    'text!opflow/view/specialtyadmin/app-content-header.html', 
    'text!opflow/view/specialtyadmin/list.html' ], 
    function($, hbr, moment, datepicker, cards, specialty, template, listTemplate) {

    
    /**
     * Initialize the page.
     * @return void
     */
        var init = function () {

            $('.action-buttons-table').on("click", '#new-specialty-button', function () {
                showNewSpecialtyModal();
            });

            $('#add-procedure-group-modal').on("click", '#save-procedure-group-button', function (e) {
                e.preventDefault();

                var specialtyId = $(this).data('specialty');
                saveNewProcedureGroup(specialtyId);
            });

            $('#add-specialty-modal').on("click", '#save-specialty-button', function () {
                saveNewSpecialty();
            });

            // Save Item button clicked
            $('#search-list-target').on('click', '.item-save', function (e) {
                // Update the user interface
                e.preventDefault();

                var $this = $(this);
                var $editRow = $this.closest('tr');
                var $readRow = $editRow.prev();
                var specialtyId = $editRow.data('item-id');

                $editRow.addClass('hidden');
                $readRow.removeClass('hidden');

                // Persist the changes to the database.
                var masterSpecialtyId = $editRow.find('.item-edit-master').val();
                var specialtyName = $editRow.find('.item-edit-specialtyName').val();
                specialty.editSpecialty(specialtyId, masterSpecialtyId, specialtyName, function (data) {
                    getListOfSpecialties();
                });
            });

            // Discard Edits button clicked
            $('#search-list-target').on('click', '.item-cancel', function (e) {
                e.preventDefault();

                var $this = $(this);
                var $editRow = $this.closest('tr');
                var $readRow = $editRow.prev();

                $editRow.addClass('hidden');
                $readRow.removeClass('hidden');
            });

            // Discard Edits button clicked
            $('#search-list-target').on('click', '.add-procedure-group', function (e) {
                e.preventDefault();

                var specialtyId = $(this).closest('tr').data('item-id');
                showNewProcedureGroupModal(specialtyId);
            });

            // Discard Edits button clicked
            $('#search-list-target').on('click', '.remove-procedure-group', function (e) {
                e.preventDefault();

                var specialtyId = $(this).closest('tr').data('specialty-id');
                var procedureGroupId = $(this).closest('tr').data('group-id');
                removeProcedureGroup(specialtyId, procedureGroupId);
            });

            // Event handler to edit card items
            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));

            getListOfSpecialties();
            getListOfProcedureGroups();
        };

        var getListOfSpecialties = function() {
            specialty.get(function (specialties) {
                specialty.getMasterSpecialties(function (masterSpecialties) {
                    var compiledListTemplate = hbr.compile(listTemplate);

                    var context = {
                        Specialties: specialties,
                        MasterSpecialties: masterSpecialties
                    };

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(context));

                    var $createSpecialty = $('#new-specialty-select');
                    $createSpecialty.empty();
                    $.each(masterSpecialties, function (idx, specialty) {
                        var specialty = new Option(specialty.SpecialtyName, specialty.SpecialtyID, false, false);
                        $createSpecialty.append(specialty);
                    });

                    $.each($('select'), function (i, specialtySelects) {
                        var originalValue = $(specialtySelects).data('original-value');
                        if (originalValue != null && originalValue != '') {
                            $(specialtySelects).val(originalValue);
                        }
                    });
                });
            });
        };

        var getListOfProcedureGroups = function () {
            var $procedureGroup = $('#new-procedure-group');
            $procedureGroup.empty();

            cards.getCategories(
                function (data) {
                    $.each(data, function (idx, procedureGroup) {
                        $procedureGroup.append(`<option value="${procedureGroup.CardCategoryID}"> 
                                       ${procedureGroup.CategoryName} 
                                  </option>`); 
                    });
                }
            );
        };

        /**
         * Allow administrators to edit a specialty.
         * @param e
         */
        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var $editRow = $readRow.next();

            $readRow.addClass('hidden');
            $editRow.removeClass('hidden');
        };

        var showNewSpecialtyModal = function () {
            $('#new-specialty-id').val('');
            $('#new-specialty-description').val('');


            $('#add-specialty-modal').modal('show');
        };

        var showNewProcedureGroupModal = function (specialtyId) {
            $('#new-procedure-group').val('');
            
            $('#save-procedure-group-button').data('specialty', specialtyId);
            $('#add-procedure-group-modal').modal('show');
        };

        var saveNewSpecialty = function () {
            var masterSpecialtyId = $('#new-specialty-select').val();
            var specialtyName = $('#new-specialty-name').val();
            
            specialty.createSpecialty(masterSpecialtyId, specialtyName, function (data) {
                $('#add-specialty-modal').modal('hide');

                // refresh user table as appropriate
                getListOfSpecialties();
            });
        };

        var saveNewProcedureGroup = function (specialtyId) {
            var procedureGroupId = $('#new-procedure-group').val();
            if (procedureGroupId == null || procedureGroupId == '') {
                alert('Please select procedure group');
                return;
            }

            $('#add-procedure-group-modal').modal('hide');
            specialty.addProcedureGroup(specialtyId, procedureGroupId, function (data) {
                // refresh user table as appropriate
                getListOfSpecialties();
            });
        };

        var removeProcedureGroup = function (specialtyId, procedureGroupId) {
            var proceed = confirm('Remove this procedure group from the specialty?');
            if (!proceed)
                return;

            specialty.removeProcedureGroup(specialtyId, procedureGroupId, function (data) {
                // refresh user table as appropriate
                getListOfSpecialties();
            });
        };

    // Initialize the page.
    init();

    // Public API
    return {};
});
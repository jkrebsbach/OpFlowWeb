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

            $('#add-procedure-group-modal').on("click", '#save-procedure-group-button', function (e) {
                e.preventDefault();

                var specialtyId = $(this).data('specialty');
                saveNewProcedureGroup(specialtyId);
            });

            $('#search-list-target').on('click', '.add-procedure-group', function (e) {
                e.preventDefault();

                var specialtyId = $(this).closest('tr').data('alias-id');
                if (specialtyId == '') {
                    alert('Specialty not yet assigned to location');
                    return;
                }
                showNewProcedureGroupModal(specialtyId);
            });

            $('#search-list-target').on('click', '.remove-procedure-group', function (e) {
                e.preventDefault();

                var specialtyId = $(this).closest('tr').data('specialty-id');
                var procedureGroupId = $(this).closest('tr').data('group-id');
                removeProcedureGroup(specialtyId, procedureGroupId);
            });

            $('.action-buttons-table').on('click', '#save-specialty-button', saveChanges);

            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));

            getListOfSpecialties();
            getListOfProcedureGroups();
        };

        var getListOfSpecialties = function () {
            $('#please-wait-modal').modal('show');
            specialty.getMasterSpecialties(function (specialties) {
                var compiledListTemplate = hbr.compile(listTemplate);

                var context = {
                    Specialties: specialties
                };

                // Insert the compiled app-header-template into the DOM.
                $('#search-list-target').html(compiledListTemplate(context));

                $('#please-wait-modal').modal('hide');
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
        var saveChanges = function (e) {
            var specialties = new Array();
            $.each($('#listBody tr.specialty-row'), function (idx, row) {
                var $specialty = $(row);
                if ($specialty.find('.specialty-assigned').is(':checked'))
                    specialties.push({
                        SpecialtyID: $specialty.data('item-id'),
                        SpecialtyName: $specialty.find('.item-edit-specialtyName').val()
                    });
            });

            if (specialties.length == 0) {
                alert('No specialties selected');
                return;
            }

            $('#please-wait-modal').modal('show');
            specialty.updateSpecialties(specialties, function (specialties) {
                getListOfSpecialties();
            });
        };

        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var $editRow = $readRow.next();

            $readRow.addClass('hidden');
            $editRow.removeClass('hidden');
        };

        var showNewProcedureGroupModal = function (specialtyId) {
            $('#new-procedure-group').val('');
            
            $('#save-procedure-group-button').data('specialty', specialtyId);
            $('#add-procedure-group-modal').modal('show');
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
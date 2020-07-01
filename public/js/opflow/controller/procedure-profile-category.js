/**
 * /procedure-profile.html page.
 */
define([
    'jquery',
    'handlebars',
    'downloadjs',
    'lodash',
    'select2',
    'opflow/model/procedure-profile',
    'text!opflow/view/procedure-profile-category/procedure-profile-category-list.html'
], function ($, hbr, downloadjs, lodash, select2, procedureProfile,
        profileCategoryTemplate) {

    var compiledProcedureProfileCategoryList = hbr.compile(profileCategoryTemplate);

    var procedureProfileId = window.getParameterByName('procedureProfileId');

    var init = function () {
        $('#procedure-profile-category-list').on('click', '.category-create-btn', showCreateCategoryModal);
        $('#procedure-profile-category-list').on('click', '.show-edit-item', showCategoryEdit);
        $('#procedure-profile-category-list').on('click', '.item-save', saveCategoryEdit);

        $('#add-category-modal').on('click', '#save-category-btn', saveNewProfileCategory);

        if (procedureProfileId != null)
            $('#dashboard-link-btn').show();

        refreshPage();
    };

    var refreshPage = function () {
        $('#please-wait-modal').modal('show');

        procedureProfile.getProcedureProfileCategories(function (data) {
            $('#please-wait-modal').modal('hide');

            $('#procedure-profile-category-list').html(compiledProcedureProfileCategoryList(data));
        });
    };

        var showCategoryEdit = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var $editRow = $row.next();

            $row.addClass('hidden');
            $editRow.removeClass('hidden');
        };

        var saveCategoryEdit = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var categoryId = $row.data('id');
            var categoryName = $row.find('.category-name-edit').val();

            $('#please-wait-modal').modal('show');
            procedureProfile.updateProcedureProfileCategory(categoryId, categoryName, function (data) {
                $('#please-wait-modal').modal('hide');

                refreshPage();
            });
        };

        var showCreateCategoryModal = function (e) {
            e.preventDefault();

            $('#add-category-modal').modal('show');
        };

        var saveNewProfileCategory = function (e) {
            e.preventDefault();

            var categoryName = $('#add-procedure-category').val();

            $('#add-category-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            procedureProfile.updateProcedureProfileCategory(null, categoryName, function (data) {
                $('#please-wait-modal').modal('hide');

                refreshPage();
            });
        };

    // Initialize the page.
    init();

    // Public API
    return {};
});